//go:build integration

// rename_integration_test.go: RenameUser against a live PostgreSQL instance
// (TEST_DATABASE_URL), with the course tables that store data under the
// username.

package repository_test

import (
	"errors"
	"testing"

	"github.com/google/uuid"

	coursesdb "github.com/genesary/pupitre/apps/api/internal/courses/db"
	coursesmodels "github.com/genesary/pupitre/apps/api/internal/courses/models"
	"github.com/genesary/pupitre/apps/api/internal/users/models"
	"github.com/genesary/pupitre/apps/api/internal/users/repository"
)

// TestUserRepository_RenameUser verifies that a rename moves the quiz
// attempts and lab checks with the username, and refuses a stale name.
func TestUserRepository_RenameUser(t *testing.T) { //nolint:paralleltest // shared db
	gdb := crudDB(t)
	ctx := t.Context()

	err := coursesdb.RunMigrations(ctx, gdb)
	if err != nil {
		t.Fatalf("migrate courses: %v", err)
	}

	err = gdb.WithContext(ctx).Exec(`TRUNCATE quiz_question_attempts, lab_checks RESTART IDENTITY`).Error
	if err != nil {
		t.Fatalf("truncate: %v", err)
	}

	id := uuid.New()

	err = gdb.WithContext(ctx).Create(&models.User{
		ID: id, Username: "JoffreySteinmann", Email: "joffrey@t.test", Role: "student",
	}).Error
	if err != nil {
		t.Fatalf("create user: %v", err)
	}

	err = gdb.WithContext(ctx).Create(&coursesmodels.QuizQuestionAttempt{
		Username: "JoffreySteinmann", CourseSlug: "linux-intro", ModuleIndex: 2, QuestionID: "q1", Attempts: 1,
	}).Error
	if err != nil {
		t.Fatalf("create attempt: %v", err)
	}

	err = gdb.WithContext(ctx).Create(&coursesmodels.LabCheck{
		Username: "JoffreySteinmann", CourseSlug: "gitlab-cicd", ModuleName: "Lab", Allow: true,
	}).Error
	if err != nil {
		t.Fatalf("create lab check: %v", err)
	}

	repo := repository.NewGormUserRepository(gdb)

	err = repo.RenameUser(ctx, id, "JoffreySteinmann", "Joffrey Steinmann")
	if err != nil {
		t.Fatalf("RenameUser: %v", err)
	}

	for _, table := range []string{"users", "quiz_question_attempts", "lab_checks"} {
		var count int64

		err = gdb.WithContext(ctx).Table(table).Where("username = ?", "Joffrey Steinmann").Count(&count).Error
		if err != nil || count != 1 {
			t.Errorf("%s under the new username: %d, %v", table, count, err)
		}
	}

	err = repo.RenameUser(ctx, id, "JoffreySteinmann", "Someone Else")
	if !errors.Is(err, repository.ErrUsernameChanged) {
		t.Errorf("stale rename: want ErrUsernameChanged, got %v", err)
	}
}
