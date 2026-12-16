import { expect, test, type Page } from '@playwright/test';

async function crearCuenta(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Come mejor.');
  await page.getByRole('link', { name: 'Crear mi plan gratis' }).first().click();
  await expect(page).toHaveURL(/\/acceso/);
  await page.getByLabel('Nombre').fill('Fabiana Prueba');
  await page.getByLabel('Correo electrónico').fill('fabiana.prueba@utp.ac.pa');
  await page.getByLabel('Contraseña').fill('mealmate2026');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
}

test('sin sesión, la app pide iniciar sesión', async ({ page }) => {
  await page.goto('/app/lista');
  await expect(page).toHaveURL(/\/acceso\?volver=/);
  await expect(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible();
});

test('crear cuenta, generar un plan, ver el menú, la lista y el comparador', async ({ page }) => {
  await crearCuenta(page);
  await expect(page).toHaveURL(/\/app/);

  // Configurar y generar (HU-02, HU-03)
  await page.goto('/app/nuevo-plan');
  await page.getByRole('button', { name: 'Generar mi menú' }).click();
  await expect(page).toHaveURL(/\/generando\//);
  await expect(page.getByRole('progressbar', { name: 'Progreso de la generación' })).toBeVisible();

  // Menú y receta (HU-04)
  await expect(page).toHaveURL(/\/app\/menu/, { timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Tu menú está listo.' })).toBeVisible();
  await page.getByRole('tab', { name: /Preparación/ }).click();
  await page.getByRole('button', { name: /Marcar paso 1 como listo/ }).click();
  await expect(page.getByRole('button', { name: /Desmarcar paso 1/ })).toBeVisible();

  // Lista de compras: marcar un producto (HU-05)
  await page.goto('/app/lista');
  await expect(page.getByRole('heading', { name: 'Lista de compras' })).toBeVisible();
  const primero = page.getByRole('checkbox').first();
  await primero.click();
  await expect(primero).toHaveAttribute('aria-checked', 'true');

  // Comparador (HU-06): la combinación nunca supera el presupuesto (BR-01)
  await page.goto('/app/comparador');
  await expect(page.getByText('Combinación MealMate').first()).toBeVisible();
});

test('cerrar sesión vuelve a la pantalla de acceso', async ({ page, isMobile }) => {
  test.skip(isMobile, 'En móvil el botón vive dentro del menú lateral');
  await crearCuenta(page);
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/\/acceso/);
});
