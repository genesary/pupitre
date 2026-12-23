import { expect, test } from '@playwright/test';

import { ACCOUNTS, signIn } from './helpers';

// Following a course: enrollment, lessons, quiz.

test('a learner enrolls in a course, then finds it in « Mes cours »', async ({ page }) => {
  await signIn(page, ACCOUNTS.alice, '/my-courses');
  await expect(page.getByText('3 cours', { exact: true })).toBeVisible();

  await page.goto('/courses/docker-fundamentals');
  await page.getByRole('button', { name: "S'inscrire au cours" }).click();
  await expect(page.getByText('Inscription confirmée')).toBeVisible();

  await page.goto('/my-courses');
  await expect(page.getByText('4 cours', { exact: true })).toBeVisible();
  await expect(page.getByText('Les fondamentaux de Docker')).toBeVisible();
});

test('a click on a catalogue card thumbnail opens the course', async ({ page }) => {
  await signIn(page, ACCOUNTS.alice, '/courses');
  // A user's click, not locator.click(): the card's stretched link covers the thumbnail.
  const box = (await page.locator('.rail-card-thumb').first().boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/courses\/[^/]+$/);
});

test('a completed course says so above « Revoir le cours »', async ({ page }) => {
  await signIn(page, ACCOUNTS.alice, '/courses/linux-intro');
  const progress = page.locator('.course-enroll-progress-header');
  await expect(progress).toContainText('Cours terminé');
  await expect(page.locator('.course-sidebar .badge-done')).toHaveText(/Terminé/);
  await expect(page.getByRole('link', { name: /Revoir le cours/ })).toBeVisible();
  // In no path: the way on is the catalogue.
  await expect(page.getByRole('link', { name: /Voir le catalogue/ })).toHaveAttribute('href', '/courses');

  await page.goto('/courses/kubernetes-basics');
  await expect(progress).toContainText('1/4 complétés');
  await expect(progress).not.toContainText('Cours terminé');
  await expect(page.locator('.course-sidebar .badge-done')).toHaveCount(0);
});

test('the breadcrumb of a course goes through its path, down to the lesson', async ({ page }) => {
  await signIn(page, ACCOUNTS.alice, '/courses/kubernetes-basics');
  const breadcrumb = page.getByRole('navigation', { name: "Fil d'Ariane" });
  await expect(breadcrumb.getByRole('link')).toHaveText(['', 'Mes parcours', 'Parcours DevOps']);

  await page.goto('/courses/kubernetes-basics/lessons/0');
  await expect(breadcrumb.getByRole('link')).toHaveText(['', 'Mes parcours', 'Parcours DevOps', 'Les bases de Kubernetes']);
  await breadcrumb.getByRole('link', { name: 'Parcours DevOps' }).click();
  await expect(page).toHaveURL('/my-paths?path=parcours-devops');

  // In no path: under the catalogue.
  await page.goto('/courses/pupitre-demo');
  await expect(breadcrumb.getByRole('link')).toHaveText(['', 'Catalogue']);
});

test('a course of a path shows its step, which leads to the path', async ({ page }) => {
  await signIn(page, ACCOUNTS.alice, '/courses/kubernetes-basics');
  const step = page.getByRole('link', { name: /étape \d+ sur \d+ Parcours DevOps/ });
  await expect(step).toContainText('étape 2 sur 5');
  await step.click();
  await expect(page).toHaveURL(/\/my-paths\?path=parcours-devops$/);
});

test('a learner follows the lessons of a course and submits its quiz', async ({ page }) => {
  await signIn(page, ACCOUNTS.alice, '/my-courses');

  await page.goto('/courses/kubernetes-basics');
  await page.getByRole('link', { name: /Continuer le cours/ }).click();
  await expect(page).toHaveURL(/\/courses\/kubernetes-basics\/lessons\/\d+$/);

  // The quiz of this course is inline: it shows at the bottom of the last lesson.
  const nav = page.locator('.lesson-nav');
  const validate = page.getByRole('button', { name: 'Valider le quiz' });
  const next = nav.getByRole('button', { name: /Suivant/ }).or(nav.getByRole('link', { name: /Suivant/ })).first();
  for (let step = 0; step < 4; step++) {
    // Wait for the lesson to render: either its quiz or the way to the next lesson.
    await expect(validate.or(next).first()).toBeVisible();
    if (await validate.isVisible()) break;
    const url = page.url();
    await next.click();
    await page.waitForURL((target) => target.href !== url);
  }
  await expect(validate).toBeVisible();

  // One answer per question: the first option.
  const questions = page.locator('.mini-q-text');
  const count = await questions.count();
  for (let i = 0; i < count; i++) {
    await questions.nth(i).locator('xpath=following-sibling::*[last()]').getByRole('button').first().click();
  }
  await validate.click();
  await expect(page.getByText(/Quiz réussi|Quiz échoué/)).toBeVisible();
  await expect(page.getByText('Correction', { exact: true })).toBeVisible();
});
