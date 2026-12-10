package db

import (
	"testing"

	"github.com/genesary/pupitre/apps/api/internal/users/fake"
	"github.com/genesary/pupitre/apps/api/internal/users/models"
	"github.com/genesary/pupitre/apps/api/internal/users/repository"
)

// TestSeedDefaultPath verifies DEFAULT_PATH_SLUG overrides the stored
// setting, and an empty value keeps what the admin chose.
func TestSeedDefaultPath(t *testing.T) {
	t.Parallel()

	for _, tc := range []struct{ slug, want string }{
		{slug: "onboarding", want: "onboarding"},
		{slug: "", want: "admin-choice"},
	} {
		settings := fake.NewSettingRepository(
			models.PlatformSetting{Key: settingKeyDefaultPathSlug, Value: "admin-choice"},
		)

		err := SeedDefaultPath(t.Context(), settings, tc.slug)
		if err != nil {
			t.Fatalf("seed %q: %v", tc.slug, err)
		}

		got := repository.ReadSetting(t.Context(), settings, settingKeyDefaultPathSlug, "")
		if got != tc.want {
			t.Errorf("seed %q: setting = %q, want %q", tc.slug, got, tc.want)
		}
	}
}
