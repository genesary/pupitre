package handlers

import (
	"context"
	"strings"
	"testing"

	"github.com/google/uuid"

	"github.com/genesary/pupitre/apps/api/internal/users/fake"
	"github.com/genesary/pupitre/apps/api/internal/users/models"
)

// TestSanitizeUsername_Spaces verifies that a name keeps one space
// between its words.
func TestSanitizeUsername_Spaces(t *testing.T) {
	t.Parallel()

	for in, want := range map[string]string{
		"Joffrey Steinmann":       "Joffrey Steinmann",
		"  Joffrey   Steinmann  ": "Joffrey Steinmann",
		"Jean-Pierre\tDupont":     "Jean-Pierre Dupont",
		"! Anne ! Marie !":        "Anne Marie",
		"   ":                     "user",
	} {
		if got := sanitizeUsername(in); got != want {
			t.Errorf("sanitizeUsername(%q): want %q, got %q", in, want, got)
		}
	}
}

// TestSanitizeUsername_NoTrailingSpace verifies that the length cut
// never ends on a space.
func TestSanitizeUsername_NoTrailingSpace(t *testing.T) {
	t.Parallel()

	got := sanitizeUsername(strings.Repeat("a", 31) + " b")
	if got != strings.Repeat("a", 31) {
		t.Errorf("want 31 a, got %q", got)
	}
}

// ssoUser is a user signed in through the OIDC provider.
func ssoUser(id uuid.UUID, username, providerUID string) models.User {
	return models.User{
		ID: id, Username: username, Email: strings.ToLower(strings.ReplaceAll(username, " ", "")) + "@example.com",
		Role: "student", IsActive: true, AuthProvider: "oidc", ProviderUserID: &providerUID,
	}
}

// TestUpsertSSOUser_SpacesOldUsername verifies that a username made
// without its spaces gets them back at the next sign-in.
func TestUpsertSSOUser_SpacesOldUsername(t *testing.T) {
	t.Parallel()

	id := uuid.New()
	users := fake.NewUserRepository(ssoUser(id, "JoffreySteinmann", "kc-1"))

	u, err := upsertSSOUser(context.Background(), users, "joffreysteinmann@example.com", "Joffrey Steinmann", nil, nil, "oidc", "kc-1")
	if err != nil {
		t.Fatalf("upsertSSOUser: %v", err)
	}

	if u.Username != "Joffrey Steinmann" {
		t.Errorf("want Joffrey Steinmann, got %q", u.Username)
	}
}

// TestUpsertSSOUser_KeepsChosenUsername verifies that a username unlike
// the old form of the name, chosen by hand or with a suffix, is kept.
func TestUpsertSSOUser_KeepsChosenUsername(t *testing.T) {
	t.Parallel()

	for _, name := range []string{"jsteinmann", "JoffreySteinmann_ab12cd", "Joffrey Steinmann"} {
		id := uuid.New()
		users := fake.NewUserRepository(ssoUser(id, name, "kc-1"))

		u, err := upsertSSOUser(context.Background(), users, "x@example.com", "Joffrey Steinmann", nil, nil, "oidc", "kc-1")
		if err != nil {
			t.Fatalf("upsertSSOUser: %v", err)
		}

		if u.Username != name {
			t.Errorf("want %q kept, got %q", name, u.Username)
		}
	}
}

// TestUpsertSSOUser_SpacedUsernameTaken verifies that the old username
// stays when another account already has the spaced one.
func TestUpsertSSOUser_SpacedUsernameTaken(t *testing.T) {
	t.Parallel()

	id := uuid.New()
	users := fake.NewUserRepository(
		ssoUser(id, "JoffreySteinmann", "kc-1"),
		ssoUser(uuid.New(), "Joffrey Steinmann", "kc-2"),
	)

	u, err := upsertSSOUser(context.Background(), users, "joffreysteinmann@example.com", "Joffrey Steinmann", nil, nil, "oidc", "kc-1")
	if err != nil {
		t.Fatalf("upsertSSOUser: %v", err)
	}

	if u.Username != "JoffreySteinmann" {
		t.Errorf("want JoffreySteinmann kept, got %q", u.Username)
	}
}
