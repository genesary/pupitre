import { expect, test } from '@playwright/test';

import { ACCOUNTS, signIn } from './helpers';

// An admin creates a course with a module; learners then see it.

test('an admin creates a public course with a module, shown in the catalogue', async ({ page }) => {
  await signIn(page, ACCOUNTS.admin, '/admin/courses');

  await page.getByRole('button', { name: '+ Nouveau cours' }).click();
  await page.getByLabel('Slug').fill('Cours E2E');
  await page.getByLabel(/^Titre/).fill('Cours de bout en bout');
  await page.getByRole('button', { name: 'Créer le cours' }).click();
  await expect(page.getByText('Lettres minuscules, chiffres et tirets uniquement', { exact: false })).toBeVisible();

  await page.getByLabel('Slug').fill('cours-e2e');
  await page.getByLabel(/Public/).check();
  await page.getByRole('button', { name: 'Créer le cours' }).click();
  await expect(page.getByText('Cours créé')).toBeVisible();

  const course = page.locator('.course-item', { hasText: 'cours-e2e' });
  await course.getByRole('button', { name: '+ Ajouter' }).click();
  await course.getByLabel('Nom *').fill('Bienvenue');
  await course.getByLabel('Contenu (markdown)').fill('## Bienvenue\n\nPremier module.');
  await course.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByText('Module ajouté')).toBeVisible();
  await expect(course.locator('.mod-name')).toHaveText(['Bienvenue']);

  await page.goto('/courses');
  await page.getByLabel('Rechercher un cours').fill('bout en bout');
  await expect(page.locator('.rail-card-title', { hasText: 'Cours de bout en bout' })).toBeVisible();
});

test('the user search of the enrollments tab shows its suggestions', async ({ page }) => {
  await signIn(page, ACCOUNTS.admin, '/admin/courses');

  await page.locator('.course-header').first().click();
  await page.getByRole('tab', { name: 'Inscriptions' }).click();
  await page.getByLabel('Rechercher un utilisateur').fill('marc');
  await expect(page.getByRole('listbox')).toBeVisible();
  await expect(page.getByRole('option', { name: /marc.manager/ })).toBeVisible();
});

test('a confirmation opened from a modal shows above it', async ({ page }) => {
  await signIn(page, ACCOUNTS.admin, '/admin/courses');

  await page.getByRole('button', { name: /Importer/ }).first().click();
  const modal = page.getByRole('dialog', { name: 'Importer depuis du markdown' });
  await modal.getByLabel('Destination').selectOption('replace');
  await modal.getByLabel('Document').fill('## Module\n\nTexte.');
  await modal.getByRole('button', { name: 'Importer' }).click();

  const confirm = page.getByRole('alertdialog');
  await expect(confirm).toBeVisible();
  // The element under the confirm button is the button itself: nothing covers it.
  const cancel = confirm.getByRole('button', { name: 'Annuler' });
  const box = await cancel.boundingBox();
  if (!box) throw new Error('No box for the cancel button');
  const onTop = await page.evaluate(
    ({ x, y }) => document.elementFromPoint(x, y)?.textContent?.trim(),
    { x: box.x + box.width / 2, y: box.y + box.height / 2 },
  );
  expect(onTop).toBe('Annuler');
});
