package db

import (
	"context"
	"fmt"

	"go.uber.org/zap"

	"github.com/genesary/pupitre/apps/api/internal/users/repository"
)

// settingKeyDefaultPathSlug is the platform_settings key of the learning path
// every user is enrolled in at login.
const settingKeyDefaultPathSlug = "default_path_slug"

// SeedDefaultPath writes the deploy-time DEFAULT_PATH_SLUG into the
// default_path_slug setting. Like SeedOIDC, the chart is authoritative: the
// value is upserted on every startup. An empty slug does nothing, so the
// admin settings page keeps the choice on deployments that do not set it.
func SeedDefaultPath(ctx context.Context, settings repository.SettingRepository, slug string) error {
	if slug == "" {
		return nil
	}

	err := settings.Upsert(ctx, settingKeyDefaultPathSlug, slug)
	if err != nil {
		return fmt.Errorf("seed setting %s: %w", settingKeyDefaultPathSlug, err)
	}

	zap.L().Info("default path seeded from deploy-time config", zap.String("slug", slug))

	return nil
}
