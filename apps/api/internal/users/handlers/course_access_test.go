package handlers

import (
	"encoding/json"
	"net/http"
	"testing"

	"github.com/genesary/pupitre/apps/api/internal/users/config"
	"github.com/genesary/pupitre/apps/api/internal/users/fake"
	"github.com/genesary/pupitre/apps/api/internal/users/repository"
)

// newEnrollRouter builds a router whose catalog holds one public course,
// one private course and one path that contains the private one.
func newEnrollRouter(t *testing.T, repos *repository.Repositories) http.Handler {
	t.Helper()

	srv, _ := newCatalogServer(t, catalogFixture{
		Courses: map[string]CourseInfo{
			"my-course": {Slug: "my-course", Title: "Public", IsPublic: true},
			"private":   {Slug: "private", Title: "Private"},
		},
		Paths: map[string]PathInfo{
			"with-private": {Slug: "with-private", Courses: []string{"my-course", "private"}},
			"without":      {Slug: "without", Courses: []string{"my-course"}},
		},
	})

	cfg := &config.Config{JWTSecret: htSecret, JWTExpiryH: htExpiry, CORSOrigins: []string{"*"}}

	return BuildRouter(&State{Repos: repos, Config: cfg, Courses: courseSourceAt(srv.URL)}, cfg, false)
}

// TestRegister_AdminOnly verifies that only an admin creates an account, and
// that the answer gives no session of the new user.
func TestRegister_AdminOnly(t *testing.T) {
	t.Parallel()

	body := `{"username":"newcomer","email":"new@test.com","password":"ValidPass9"}`

	cases := map[string]struct {
		auth string
		want int
	}{
		"visitor": {auth: "", want: http.StatusUnauthorized},
		"learner": {auth: htAuthHeader(t, "student"), want: http.StatusForbidden},
		"manager": {auth: htAuthHeader(t, "manager"), want: http.StatusForbidden},
		"admin":   {auth: htAuthHeader(t, "admin"), want: http.StatusCreated},
	}

	for name, test := range cases {
		t.Run(name, func(t *testing.T) {
			t.Parallel()

			repos := fake.NewRepositories()

			rec := htDo(t, newTestRouterWithRepos(repos), http.MethodPost, "/api/auth/register", body, test.auth)
			if rec.Code != test.want {
				t.Fatalf("want %d, got %d: %s", test.want, rec.Code, rec.Body.String())
			}

			_, err := repos.Users.FindByEmail(t.Context(), "new@test.com")
			if created := err == nil; created != (test.want == http.StatusCreated) {
				t.Errorf("account created = %v", created)
			}

			var answer map[string]any

			err = json.Unmarshal(rec.Body.Bytes(), &answer)
			if err != nil {
				t.Fatalf("decode answer: %v", err)
			}

			if _, found := answer["token"]; found {
				t.Error("the answer carries a session token")
			}
		})
	}
}

// TestEnroll_ClosedCourse verifies that a learner enrolls neither in a
// private course nor in one that does not exist.
func TestEnroll_ClosedCourse(t *testing.T) {
	t.Parallel()

	for _, slug := range []string{"private", "no-such-course"} {
		repos := fake.NewRepositories()

		err := repos.Paths.Enroll(t.Context(), htStudentID, "without")
		if err != nil {
			t.Fatalf("seed path enrollment: %v", err)
		}

		rec := htDo(t, newEnrollRouter(t, repos), http.MethodPost, "/api/enrollments/"+slug, "",
			htAuthHeaderForSubject(t, "student", htStudentID))
		if rec.Code != http.StatusNotFound {
			t.Errorf("%s: want 404, got %d: %s", slug, rec.Code, rec.Body.String())
		}

		enrolled, err := repos.Enrollments.Exists(t.Context(), htStudentID, slug)
		if err != nil {
			t.Fatalf("Exists: %v", err)
		}

		if enrolled {
			t.Errorf("%s: the learner was enrolled", slug)
		}
	}
}

// TestEnroll_PrivateCourseOpened verifies that a private course stays open
// to an admin, an enrolled learner and a learner of a path containing it.
func TestEnroll_PrivateCourseOpened(t *testing.T) {
	t.Parallel()

	enrolled := fake.NewRepositories()

	err := enrolled.Enrollments.Create(t.Context(), htStudentID, "private")
	if err != nil {
		t.Fatalf("seed enrollment: %v", err)
	}

	onPath := fake.NewRepositories()

	err = onPath.Paths.Enroll(t.Context(), htStudentID, "with-private")
	if err != nil {
		t.Fatalf("seed path enrollment: %v", err)
	}

	cases := map[string]struct {
		repos *repository.Repositories
		role  string
	}{
		"admin":    {repos: fake.NewRepositories(), role: "admin"},
		"enrolled": {repos: enrolled, role: "student"},
		"path":     {repos: onPath, role: "student"},
	}

	for name, test := range cases {
		rec := htDo(t, newEnrollRouter(t, test.repos), http.MethodPost, "/api/enrollments/private", "",
			htAuthHeaderForSubject(t, test.role, htStudentID))
		if rec.Code != http.StatusOK {
			t.Errorf("%s: want 200, got %d: %s", name, rec.Code, rec.Body.String())
		}
	}
}
