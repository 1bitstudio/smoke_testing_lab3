import { test, expect } from '@playwright/test';

test.afterEach(async ({ page }, testInfo) => {
  const safeTitle = testInfo.title
    .replace(/[^\p{L}\p{N}\-_]+/gu, '_')
    .slice(0, 80);

  const screenshotPath = testInfo.outputPath(`${safeTitle}.png`);

  await page.screenshot({
    path: screenshotPath,
    fullPage: true,
  });
});

test('Главная страница открывается и отображается верхнее меню', async ({ page }) => {
  await page.goto('https://automationexercise.com/');

  await expect(page).toHaveURL(/automationexercise\.com/);
  await expect(page.getByRole('link', { name: /Home/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Products/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Cart/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Signup \/ Login/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Contact us/i })).toBeVisible();
});

test('Переход на страницу Test Cases работает', async ({ page }) => {
  await page.goto('https://automationexercise.com/');

  await page.locator('header').getByRole('link', { name: 'Test Cases' }).click();

  await expect(page).toHaveURL(/\/test_cases$/);
  await expect(page.getByText(/Below is the list of test Cases/i)).toBeVisible();
});

test('Переход на страницу Products и открытие карточки товара работает', async ({ page }) => {
  await page.goto('https://automationexercise.com/');

  await page.getByRole('link', { name: /Products/i }).click();
  await expect(page).toHaveURL(/products/);
  await expect(page.getByText(/All Products/i)).toBeVisible();

  await page.locator('a[href*="/product_details/"]').first().click();

  await expect(page).toHaveURL(/product_details/);
});

test('Поиск товара работает', async ({ page }) => {
  await page.goto('https://automationexercise.com/products');

  await expect(page.getByText(/All Products/i)).toBeVisible();

  await page.locator('#search_product').fill('Top');
  await page.locator('#submit_search').click();

  await expect(page.getByText(/Searched Products/i)).toBeVisible();
});

test('Страница Cart открывается', async ({ page }) => {
  await page.goto('https://automationexercise.com/');

  await page.locator('header').getByRole('link', { name: 'Cart' }).click();

  await expect(page).toHaveURL(/\/view_cart$/);
  await expect(page.locator('li.active')).toHaveText('Shopping Cart');
  await expect(page.getByText('Cart is empty!')).toBeVisible();
});

test('Страница Signup Login открывается и поля доступны для ввода', async ({ page }) => {
  await page.goto('https://automationexercise.com/');

  await page.getByRole('link', { name: /Signup \/ Login/i }).click();

  await expect(page).toHaveURL(/login/);
  await expect(page.getByText(/Login to your account/i)).toBeVisible();
  await expect(page.getByText(/New User Signup/i)).toBeVisible();

  await page.locator('input[data-qa="login-email"]').fill('test@example.com');
  await page.locator('input[data-qa="login-password"]').fill('12345678');

  await expect(page.locator('input[data-qa="login-email"]')).toHaveValue('test@example.com');
  await expect(page.locator('input[data-qa="login-password"]')).toHaveValue('12345678');
});

test('Блок Subscription в футере доступен после скролла', async ({ page }) => {
  await page.goto('https://automationexercise.com/');

  const footer = page.locator('footer');
  await footer.scrollIntoViewIfNeeded();

  await expect(page.getByText(/Subscription/i)).toBeVisible();

  await page.locator('footer input[type="email"]').fill(`student_${Date.now()}@mail.test`);
  await page.locator('footer button, footer [type="submit"]').first().click();

  await expect(page.getByText(/You have been successfully subscribed!/i)).toBeVisible();
});

test('Страница Contact us открывается и форма заполняется', async ({ page }) => {
  await page.goto('https://automationexercise.com/');

  await page.getByRole('link', { name: /Contact us/i }).click();

  await expect(page).toHaveURL(/contact_us/);
  await expect(page.getByText(/Feedback For Us/i)).toBeVisible();

  await page.locator('input[data-qa="name"]').fill('Ivan Ivanov');
  await page.locator('input[data-qa="email"]').fill('ivan@example.com');
  await page.locator('input[data-qa="subject"]').fill('Smoke test');
  await page.locator('textarea[data-qa="message"]').fill('This is an automated smoke test message.');

  await expect(page.locator('input[data-qa="name"]')).toHaveValue('Ivan Ivanov');
  await expect(page.locator('input[data-qa="email"]')).toHaveValue('ivan@example.com');
  await expect(page.locator('input[data-qa="subject"]')).toHaveValue('Smoke test');
});

test('Форма Contact us отправляется успешно', async ({ page }) => {
  await page.goto('https://automationexercise.com/contact_us');

  page.once('dialog', async dialog => {
    await dialog.accept();
  });

  await page.locator('input[data-qa="name"]').fill('Ivan Ivanov');
  await page.locator('input[data-qa="email"]').fill('ivan@example.com');
  await page.locator('input[data-qa="subject"]').fill('Smoke test');
  await page.locator('textarea[data-qa="message"]').fill('Automated message from Playwright.');

  await page.locator('input[data-qa="submit-button"]').click();

  await expect(page.locator('#contact-page .status.alert-success')).toBeVisible();
  await expect(page.locator('#contact-page .status.alert-success')).toHaveText(
    'Success! Your details have been submitted successfully.'
  );
});

test('Скролл вверх после перехода в футер работает', async ({ page }) => {
  await page.goto('https://automationexercise.com/');

  const footer = page.locator('footer');
  await footer.scrollIntoViewIfNeeded();
  await expect(page.getByText(/Subscription/i)).toBeVisible();

  const scrollUpButton = page.locator('#scrollUp');
  await expect(scrollUpButton).toBeVisible();
  await scrollUpButton.click();

  await expect(page.locator('body')).toContainText('AutomationExercise');
});