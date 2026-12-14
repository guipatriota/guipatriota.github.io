import { expect, test } from '@playwright/test';

const pages = [
  { locale: 'en', path: '/', role: 'PhD student in Computer Science' },
  { locale: 'fr', path: '/fr/', role: 'Étudiant au doctorat en informatique' },
  { locale: 'pt', path: '/pt/', role: 'Doutorando em Ciência da Computação' },
];

const hrefs = {
  email: 'mailto:guilherme.ditzel.patriota@usherbrooke.ca',
  phone: 'tel:+14389269872',
  whatsapp: 'https://wa.me/14389269872',
  linkedin: 'https://www.linkedin.com/in/guilhermepatriota',
  github: 'https://github.com/guipatriota',
  scholar: 'https://scholar.google.com/citations?user=CV-UiU4AAAAJ',
  orcid: 'https://orcid.org/0009-0009-0840-6316',
};

for (const { locale, path, role } of pages) {
  test(`cartão em ${locale}`, async ({ page, baseURL }) => {
    const consoleErrors: string[] = [];
    const externalRequests: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));
    page.on('request', (request) => {
      if (!request.url().startsWith(baseURL!)) externalRequests.push(request.url());
    });

    await page.goto(path, { waitUntil: 'networkidle' });

    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guilherme D. Patriota');
    await expect(page.getByText(role, { exact: true })).toBeVisible();
    await expect(page.getByText('J1K 2R1')).toBeVisible();

    for (const [id, href] of Object.entries(hrefs)) {
      await expect(page.locator(`[data-contact="${id}"]`), id).toHaveAttribute('href', href);
    }
    await expect(page.locator('[data-contact]')).toHaveCount(Object.keys(hrefs).length);
    await expect(page.locator('a.save')).toHaveAttribute('href', '/guilherme-patriota.vcf');

    // Sem JavaScript no cliente, a página funciona igual com ele desligado.
    await expect(page.locator('script')).toHaveCount(0);

    const avatar = page.getByRole('img');
    await expect(avatar).toBeVisible();
    expect(await avatar.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'sem rolagem horizontal').toBeLessThanOrEqual(0);

    expect(consoleErrors).toEqual([]);
    expect(externalRequests).toEqual([]);
  });
}

test('o seletor de idioma troca de página', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Français' }).click();
  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.getByRole('link', { name: 'Français' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('o vCard é servido com os dados do cartão', async ({ request }) => {
  const response = await request.get('/guilherme-patriota.vcf');
  expect(response.status()).toBe(200);
  const card = await response.text();
  expect(card.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n')).toBe(true);
  expect(card).toContain('FN:Guilherme D. Patriota');
  expect(card).toContain('ORG:Université de Sherbrooke');
  expect(card).toContain('TEL;TYPE=CELL:+14389269872');
  expect(card).not.toMatch(/ADR;TYPE=HOME/);
});

test('página inexistente mostra o 404', async ({ page }) => {
  const response = await page.goto('/nao-existe/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});
