package handlers

import (
	"context"
	"fmt"
	"net/http"
	"slices"

	"go.uber.org/zap"

	"github.com/genesary/pupitre/apps/api/internal/platform/middleware"
)

// openCourse returns the course a learner asks to join by themselves. It
// writes the error response and returns ok=false when the course does not
// exist, or is private and was not opened to them: both get the same 404,
// so the answer does not tell that a private course exists. The course is
// read from its source, not from the cached catalog, and an unreadable
// course is refused.
func (s *State) openCourse(writer http.ResponseWriter, req *http.Request, slug string) (CourseInfo, bool) {
	courses, err := s.courseSource().Courses(req.Context(), []string{slug})
	if err != nil {
		zap.L().Error("read course failed", zap.String("courseSlug", slug), zap.Error(err))
		s.Error(writer, http.StatusBadGateway, "Failed to read the course")

		return CourseInfo{}, false
	}

	index := slices.IndexFunc(courses, func(course CourseInfo) bool { return course.Slug == slug })
	if index < 0 {
		s.Error(writer, http.StatusNotFound, "Course not found")

		return CourseInfo{}, false
	}

	course := courses[index]
	if course.IsPublic {
		return course, true
	}

	allowed, err := s.canJoinPrivateCourse(req.Context(), s.claims(req), slug)
	if err != nil {
		zap.L().Error("private course check failed", zap.String("courseSlug", slug), zap.Error(err))
		s.Error(writer, http.StatusInternalServerError, "Database error")

		return CourseInfo{}, false
	}

	if !allowed {
		s.Error(writer, http.StatusNotFound, "Course not found")

		return CourseInfo{}, false
	}

	return course, true
}

// canJoinPrivateCourse reports whether a private course is open to the
// caller: an admin, a learner someone enrolled in it, or a learner of a
// path that contains it. The courses domain shows a private course to the
// same people.
func (s *State) canJoinPrivateCourse(ctx context.Context, claims *middleware.Claims, slug string) (bool, error) {
	if claims.Role == groupsRoleAdmin {
		return true, nil
	}

	enrolled, err := s.IsEnrolled(ctx, claims.Subject, slug)
	if err != nil || enrolled {
		return enrolled, err
	}

	rows, err := s.Repos.Paths.MyEnrollments(ctx, claims.Subject, nil, 0)
	if err != nil {
		return false, fmt.Errorf("list path enrollments: %w", err)
	}

	if len(rows) == 0 {
		return false, nil
	}

	slugs := make([]string, 0, len(rows))
	for _, row := range rows {
		slugs = append(slugs, row.Slug)
	}

	paths, err := s.courseSource().Paths(ctx, slugs)
	if err != nil {
		return false, fmt.Errorf("read paths: %w", err)
	}

	return slices.ContainsFunc(paths, func(path PathInfo) bool {
		return slices.Contains(path.Courses, slug)
	}), nil
}
