import { expect, test } from '@playwright/test';

test('la raíz redirige al login', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Bienvenido a TiendaYa' })).toBeVisible();
});

test('explorar como invitado abre el catálogo', async ({ page }) => {
  await page.goto('/login');
  await page.getByText('Explorar como invitado').click();
  await expect(page).toHaveURL(/\/catalogo$/);
  await expect(page.getByText('¿Qué buscas hoy?')).toBeVisible();
});
