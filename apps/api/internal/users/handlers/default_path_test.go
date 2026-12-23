package handlers

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/google/uuid"

	"github.com/genesary/pupitre/apps/api/internal/users/config"
	"github.com/genesary/pupitre/apps/api/internal/users/fake"
	"github.com/genesary/pupitre/apps/api/internal/users/models"
)

// defaultPathState returns a State whose catalog serves devops-path and whose
// default_path_slug setting is slug.
func defaultPathState(t *testing.T, slug string) *State {
	t.Helper()

	courseSvc, _ := newCatalogServer(t, catalogFixture{Paths: map[string]PathInfo{
		"devops-path": {Slug: "devops-path", Title: "Parcours DevOps", Courses: []string{"lab1"}},
	}})

	repos := fake.NewRepositories()
	repos.Settings = fake.NewSettingRepository(
		models.PlatformSetting{Key: settingKeyDefaultPathSlug, Value: slug},
	)

	return &State{
		Repos:   repos,
		Config:  &config.Config{JWTSecret: htSecret, JWTExpiryH: htExpiry},
		Courses: courseSourceAt(courseSvc.URL),
	}
}

// ssoLoginEnrolledPaths signs a new user in through SSO and returns whether
// they end up enrolled in devops-path.
func ssoLoginEnrolledPaths(t *testing.T, s *State) bool {
	t.Helper()

	ctx := context.Background()
	rec := httptest.NewRecorder()
	s.completeSSOLogin(ctx, rec, "learner@test.com", "Learner", nil, nil, "oidc", "oidc-sub-learner", nil, nil)

	if rec.Code != http.StatusOK {
		t.Fatalf("want 200, got %d: %s", rec.Code, rec.Body.String())
	}

	user, err := s.Repos.Users.FindByEmail(ctx, "learner@test.com")
	if err != nil {
		t.Fatalf("find user: %v", err)
	}

	enrolled, err := s.Repos.Paths.EnrolledInAny(ctx, user.ID.String(), []string{"devops-path"})
	if err != nil {
		t.Fatalf("check enrollment: %v", err)
	}

	return enrolled
}

// TestCompleteSSOLogin_EnrollsInDefaultPath verifies a login enrolls the
// user in the path named by default_path_slug.
func TestCompleteSSOLogin_EnrollsInDefaultPath(t *testing.T) {
	t.Parallel()

	if !ssoLoginEnrolledPaths(t, defaultPathState(t, "devops-path")) {
		t.Error("want the user enrolled in the default path")
	}
}

// TestCompleteSSOLogin_NoDefaultPath verifies an empty or unknown
// default_path_slug enrolls nobody and does not break the login.
func TestCompleteSSOLogin_NoDefaultPath(t *testing.T) {
	t.Parallel()

	for _, slug := range []string{"", "missing-path", "../bad"} {
		if ssoLoginEnrolledPaths(t, defaultPathState(t, slug)) {
			t.Errorf("slug %q: want no enrollment", slug)
		}
	}
}

// enrolledInDevopsPath reports whether the user with email is enrolled in
// devops-path.
func enrolledInDevopsPath(t *testing.T, s *State, email string) bool {
	t.Helper()

	user, err := s.Repos.Users.FindByEmail(t.Context(), email)
	if err != nil {
		t.Fatalf("find user: %v", err)
	}

	enrolled, err := s.Repos.Paths.EnrolledInAny(t.Context(), user.ID.String(), []string{"devops-path"})
	if err != nil {
		t.Fatalf("check enrollment: %v", err)
	}

	return enrolled
}

// TestLogin_EnrollsInDefaultPath verifies a local login enrolls the user in
// the default path.
func TestLogin_EnrollsInDefaultPath(t *testing.T) {
	t.Parallel()

	s := defaultPathState(t, "devops-path")
	hash := htLoginHash
	s.Repos.Users = fake.NewUserRepository(models.User{
		ID: uuid.New(), Username: "local", Email: "local@test.com", PasswordHash: &hash,
		Role: "student", IsActive: true, AuthProvider: "local",
	})

	body := fmt.Sprintf(`{"email":"local@test.com","password":%q}`, htLoginPassword)

	rec := htDo(t, BuildRouter(s, s.Config, false), http.MethodPost, "/api/auth/login", body, "")
	if rec.Code != http.StatusOK {
		t.Fatalf("want 200, got %d: %s", rec.Code, rec.Body.String())
	}

	if !enrolledInDevopsPath(t, s, "local@test.com") {
		t.Error("want the user enrolled in the default path")
	}
}

// TestRegister_EnrollsInDefaultPath verifies a new account is enrolled in
// the default path.
func TestRegister_EnrollsInDefaultPath(t *testing.T) {
	t.Parallel()

	s := defaultPathState(t, "devops-path")
	body := `{"username":"newcomer","email":"new@test.com","password":"TestPass99"}`

	rec := htDo(t, BuildRouter(s, s.Config, false), http.MethodPost, "/api/auth/register", body, htAuthHeader(t, "admin"))
	if rec.Code != http.StatusCreated {
		t.Fatalf("want 201, got %d: %s", rec.Code, rec.Body.String())
	}

	if !enrolledInDevopsPath(t, s, "new@test.com") {
		t.Error("want the new user enrolled in the default path")
	}
}
