import { expect, test } from '@playwright/test';

test('student1 can log in, create an appointment, and see it in the list', async ({
  page,
}) => {
  await page.goto('/login');

  await page.getByLabel('Username').fill('student1');
  await page.getByLabel('Password').fill('pass1234');
  await page.getByRole('button', { name: /sign in/i }).click();

  await expect(page).toHaveURL(/\/dashboard/);

  const uniqueReason = `Playwright checkup ${Date.now()}`;
  await page.getByLabel('Reason for Appointment').fill(uniqueReason);
  await page.getByRole('button', { name: /book appointment/i }).click();

  await expect(page.getByText(uniqueReason)).toBeVisible({ timeout: 10000 });
});
