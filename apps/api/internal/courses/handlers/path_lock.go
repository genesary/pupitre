package handlers

import (
	"context"
	"net/http"
	"slices"

	"go.uber.org/zap"

	"github.com/genesary/pupitre/apps/api/internal/courses/content"
)

// pathLockedMessage refuses a course the learner's path has not opened yet.
const pathLockedMessage = "Complete the previous course of your path first"

// started reports whether the learner has worked on the course.
func (p *courseProgress) started() bool {
	return len(p.Viewed) > 0 || len(p.Modules) > 0
}

// lockedByPath reports whether the learner's paths keep courseSlug closed:
// they are enrolled in a path holding it, and the course before it is not
// completed. It follows the statuses of /api/my/paths.
//
// A course already started stays open, and so does one that any of the
// learner's paths has reached. A failed lookup locks nothing.
func (s *State) lockedByPath(ctx context.Context, courseSlug, userID string, progress *courseProgress) bool {
	if progress.started() {
		return false
	}

	locked := false

	for _, path := range s.coursePaths(ctx, courseSlug) {
		position := slices.Index(path.Courses, courseSlug)
		if position < 0 || !s.pathEnrollmentCheck(ctx, userID, []string{path.Slug}) {
			continue
		}

		if position == 0 || s.courseCompleted(ctx, path.Courses[position-1], userID) {
			return false
		}

		locked = true
	}

	return locked
}

// coursePaths returns the course paths holding courseSlug.
func (s *State) coursePaths(ctx context.Context, courseSlug string) []*content.Path {
	slugs, err := s.Repos.Paths.SlugsContainingCourse(ctx, courseSlug)
	if err != nil {
		zap.L().Error("list paths containing course failed",
			zap.String("courseSlug", courseSlug), zap.Error(err))

		return nil
	}

	if len(slugs) == 0 {
		return nil
	}

	paths, err := s.Repos.Paths.ListBySlugs(ctx, slugs)
	if err != nil {
		zap.L().Error("load paths failed", zap.Strings("slugs", slugs), zap.Error(err))

		return nil
	}

	return slices.DeleteFunc(paths, func(path *content.Path) bool { return path.Kind == pathKindSkill })
}

// courseCompleted reports whether the learner completed courseSlug. A failed
// lookup counts as completed, so that it locks nothing.
func (s *State) courseCompleted(ctx context.Context, courseSlug, userID string) bool {
	completed, err := s.users().CompletedCourses(ctx, userID, []string{courseSlug})
	if err != nil {
		zap.L().Warn("failed to load completed courses", zap.String("courseSlug", courseSlug), zap.Error(err))

		return true
	}

	return slices.Contains(completed, courseSlug)
}

// refuseClosedCourse answers 403 and reports true when the course is private
// and the requester is not enrolled in it, or when their paths keep it
// closed. It guards the lab check routes, which do not load a learnerView.
// Admins are never refused.
func (s *State) refuseClosedCourse(writer http.ResponseWriter, req *http.Request, course *content.Course) bool {
	claims := s.claims(req)
	if claims == nil || claims.Role == roleAdmin {
		return false
	}

	progress := s.courseProgress(req.Context(), course.Slug, claims.Subject)
	if !course.IsPublic && !progress.Enrolled {
		s.Error(writer, http.StatusForbidden, "Not enrolled")

		return true
	}

	if !s.lockedByPath(req.Context(), course.Slug, claims.Subject, progress) {
		return false
	}

	s.Error(writer, http.StatusForbidden, pathLockedMessage)

	return true
}
