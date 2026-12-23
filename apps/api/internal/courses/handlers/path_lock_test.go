package handlers

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"

	"github.com/genesary/pupitre/apps/api/internal/courses/config"
	"github.com/genesary/pupitre/apps/api/internal/courses/content"
	"github.com/genesary/pupitre/apps/api/internal/courses/fake"
	"github.com/genesary/pupitre/apps/api/internal/courses/repository"
)

// pathLearner is what the users domain knows of the learner of a test.
type pathLearner struct {
	outsider  bool     // not enrolled in the requested course
	paths     []string // paths they are enrolled in
	completed []string // courses they completed
	viewed    []string // lessons viewed in the requested course
}

// pathLockState is a State with three public courses, ordered in the
// "devops" path; "kubernetes" also opens the "containers" path. A fourth
// course, "private", is in no path.
func pathLockState(t *testing.T, learner pathLearner) *State {
	t.Helper()

	reply := func(body func(slugs []string) any) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			query := r.URL.Query()
			slugs := strings.Split(query.Get("courseSlugs")+query.Get("pathSlugs"), ",")

			err := json.NewEncoder(w).Encode(body(slugs))
			if err != nil {
				t.Errorf("encode: %v", err)
			}
		}
	}

	userSrv := newUserServiceMockWith(map[string]http.HandlerFunc{
		"/internal/paths/check": reply(func(slugs []string) any {
			return map[string]bool{"enrolled": slices.ContainsFunc(slugs, func(slug string) bool {
				return slices.Contains(learner.paths, slug)
			})}
		}),
		"/internal/enrollments/check": reply(func([]string) any {
			return map[string]bool{"enrolled": !learner.outsider}
		}),
		"/internal/progress/completed-courses": reply(func(slugs []string) any {
			return map[string][]string{"completed": slices.DeleteFunc(slugs, func(slug string) bool {
				return !slices.Contains(learner.completed, slug)
			})}
		}),
		"/internal/progress/overview": reply(func([]string) any {
			return map[string]any{"enrolled": !learner.outsider, "viewed": learner.viewed, "viewedCount": len(learner.viewed)}
		}),
	})
	t.Cleanup(userSrv.Close)

	course := func(slug string) *content.Course {
		return &content.Course{Slug: slug, Title: slug, IsPublic: true, Modules: []content.Module{
			{Name: "Intro", Type: "text", InlineContent: "x"},
			{Name: "Lab", Type: "lab", Src: "https://git.test/labs", Ref: "main", Path: "lab.md"},
		}}
	}

	private := course("private")
	private.IsPublic = false

	cfg := &config.Config{JWTSecret: "test-secret", JWTExpiryH: 24}

	return withPeers(NewState(cfg, &repository.Repositories{
		Courses: fake.NewCourseRepository(course("docker"), course("kubernetes"), course("gitlab"), private),
		Paths: fake.NewPathRepository(
			&content.Path{Slug: "devops", Title: "DevOps", Kind: "course", Courses: []string{"docker", "kubernetes", "gitlab"}},
			&content.Path{Slug: "containers", Title: "Containers", Kind: "course", Courses: []string{"kubernetes"}},
		),
		QuizAttempts: fake.NewQuizAttemptRepository(),
		LabChecks:    fake.NewLabCheckRepository(),
	}), userSrv.URL, "")
}

// pathLockRequest sends a request to the API and returns its status.
func pathLockRequest(t *testing.T, state *State, method, url, auth string) int {
	t.Helper()

	req := httptest.NewRequestWithContext(t.Context(), method, url, strings.NewReader(`{"allow":true}`))
	req.Header.Set("Authorization", auth)

	rec := httptest.NewRecorder()
	BuildRouter(state, state.Config, false).ServeHTTP(rec, req)

	return rec.Code
}

// TestPathLock_Modules covers who may open a course held by a path.
func TestPathLock_Modules(t *testing.T) {
	t.Parallel()

	devops := []string{"devops"}

	tests := map[string]struct {
		learner pathLearner
		course  string
		want    int
	}{
		"first course":               {pathLearner{paths: devops}, "docker", http.StatusOK},
		"previous not completed":     {pathLearner{paths: devops}, "kubernetes", http.StatusForbidden},
		"previous completed":         {pathLearner{paths: devops, completed: []string{"docker"}}, "kubernetes", http.StatusOK},
		"two courses ahead":          {pathLearner{paths: devops, completed: []string{"docker"}}, "gitlab", http.StatusForbidden},
		"already started":            {pathLearner{paths: devops, viewed: []string{"intro"}}, "gitlab", http.StatusOK},
		"not enrolled in the path":   {pathLearner{}, "gitlab", http.StatusOK},
		"opened by the other path":   {pathLearner{paths: []string{"devops", "containers"}}, "kubernetes", http.StatusOK},
		"enrolled in the other path": {pathLearner{paths: []string{"containers"}}, "gitlab", http.StatusOK},
	}

	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			t.Parallel()

			state := pathLockState(t, test.learner)

			got := pathLockRequest(t, state, http.MethodGet, "/api/courses/"+test.course+"/modules", authHeader(t, "test-secret"))
			if got != test.want {
				t.Errorf("want %d, got %d", test.want, got)
			}
		})
	}
}

// TestPathLock_AdminBypass lets an admin open any course of their path.
func TestPathLock_AdminBypass(t *testing.T) {
	t.Parallel()

	state := pathLockState(t, pathLearner{paths: []string{"devops"}})

	got := pathLockRequest(t, state, http.MethodGet, "/api/courses/gitlab/modules", adminAuthHeader(t, "test-secret"))
	if got != http.StatusOK {
		t.Errorf("want 200, got %d", got)
	}
}

// TestPathLock_Routes refuses every way to work on a locked course.
func TestPathLock_Routes(t *testing.T) {
	t.Parallel()

	state := pathLockState(t, pathLearner{paths: []string{"devops"}})

	for _, route := range []string{
		"GET /modules/0",
		"POST /modules/0/submit",
		"POST /modules/1/check",
		"POST /modules/1/steps/0/check",
		"POST /modules/1/record",
		"GET /lessons/intro",
		"POST /lessons/intro/complete",
	} {
		method, path, _ := strings.Cut(route, " ")

		got := pathLockRequest(t, state, method, "/api/courses/gitlab"+path, authHeader(t, "test-secret"))
		if got != http.StatusForbidden {
			t.Errorf("%s: want 403, got %d", route, got)
		}
	}
}

// TestPrivateCourse_LabRoutes closes the labs of a private course to a
// learner who is not enrolled in it, and to nobody else.
func TestPrivateCourse_LabRoutes(t *testing.T) {
	t.Parallel()

	outsider := pathLockState(t, pathLearner{outsider: true})
	enrolled := pathLockState(t, pathLearner{})

	for _, path := range []string{"/modules/1/check", "/modules/1/steps/0/check", "/modules/1/record"} {
		url := "/api/courses/private" + path

		if got := pathLockRequest(t, outsider, http.MethodPost, url, authHeader(t, "test-secret")); got != http.StatusForbidden {
			t.Errorf("%s not enrolled: want 403, got %d", path, got)
		}
	}

	record := "/api/courses/private/modules/1/record"

	if got := pathLockRequest(t, enrolled, http.MethodPost, record, authHeader(t, "test-secret")); got != http.StatusOK {
		t.Errorf("enrolled: want 200, got %d", got)
	}

	if got := pathLockRequest(t, outsider, http.MethodPost, record, adminAuthHeader(t, "test-secret")); got != http.StatusOK {
		t.Errorf("admin: want 200, got %d", got)
	}
}

// TestPrivateCourse_LabList hides the lab titles of a private course like
// the course itself.
func TestPrivateCourse_LabList(t *testing.T) {
	t.Parallel()

	state := pathLockState(t, pathLearner{outsider: true})

	for _, path := range []string{"/labs", "/labs/lab"} {
		url := "/api/courses/private" + path

		if got := pathLockRequest(t, state, http.MethodGet, url, authHeader(t, "test-secret")); got != http.StatusNotFound {
			t.Errorf("%s learner: want 404, got %d", path, got)
		}

		if got := pathLockRequest(t, state, http.MethodGet, url, adminAuthHeader(t, "test-secret")); got != http.StatusOK {
			t.Errorf("%s admin: want 200, got %d", path, got)
		}
	}
}
