import { expect, test } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.describe('APEX MOTORWORKS E2E', () => {
  test('1. Публичный сайт: Hero-видео, цены в сумах, +998, адаптивность, отправка заявки и отсутствие админки', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // Hero video & UZS pricing present
    const video = page.locator('video[src="/videos/hero-bg.mp4"]');
    await expect(video).toBeVisible();
    await expect(page.locator('#services')).toContainText('сум');

    // No admin mentions or /admin links on public site
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/админка|панель администратора/i);
    await expect(page.locator('a[href="/admin"]')).toHaveCount(0);

    // No horizontal overflow on desktop
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(desktopOverflow).toBeLessThanOrEqual(1);

    // No horizontal overflow on mobile 390px
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(mobileOverflow).toBeLessThanOrEqual(1);

    // Return to desktop & test category filter + booking form submission
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('tab', { name: 'Диагностика' }).click();
    await expect(page.locator('#services')).toContainText(
      'Компьютерная диагностика и осциллография'
    );

    await page.locator('#booking-name').fill('Алишер Тест');
    await page.locator('#booking-phone').fill('905554433');
    await expect(page.locator('#booking-phone')).toHaveValue('+998 (90) 555-44-33');
    await page.locator('#booking-car').fill('BYD Han EV');
    await page.locator('#booking-date').fill('2026-12-20');
    await page.locator('#booking-comment').fill('Проверка ходовой и батареи');

    await page.locator('#booking button[type="submit"]').click();
    await expect(page.locator('#booking [role="status"]')).toContainText(
      'сохранена в базе сервиса'
    );

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('2. AI-ассистент: база админки -> промах -> автосохранение AI -> повтор из базы, без кнопок edit/delete и пояснений источника', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    await page.getByTestId('assistant-toggle').click();
    const panel = page.getByTestId('assistant-panel');
    await expect(panel).toBeVisible();

    // 1) Pre-seeded KB hit
    await page.getByTestId('assistant-input').fill('Сколько стоит замена масла?');
    await page.getByTestId('assistant-send').click();

    const assistantMsgs = panel.locator(
      '[data-testid="chat-message"][data-role="assistant"]'
    );
    await expect(assistantMsgs).toHaveCount(1, { timeout: 15_000 });
    await expect(assistantMsgs.nth(0)).toContainText('680 000 сум');
    await expect(assistantMsgs.nth(0)).toHaveAttribute('data-source', 'kb');

    // No technical source explanations & no edit/delete buttons inside user assistant
    const panelText = await panel.innerText();
    expect(panelText).not.toContain('Из базы сервиса');
    expect(panelText).not.toContain('сохранено в базу');
    await expect(panel.getByTestId('message-source')).toHaveCount(0);
    await expect(panel.getByTestId('edit-message-btn')).toHaveCount(0);
    await expect(panel.getByTestId('delete-message-btn')).toHaveCount(0);

    // 2) Brand-new question -> AI fallback -> saved to DB
    const uniqueQ = 'Делаете ли калибровку радара адаптивного круиза на Audi Q8?';
    await page.getByTestId('assistant-input').fill(uniqueQ);
    await page.getByTestId('assistant-send').click();

    await expect(assistantMsgs).toHaveCount(2, { timeout: 15_000 });
    await expect(assistantMsgs.nth(1)).toHaveAttribute('data-source', 'ai');

    // 3) Repeat exact same question -> now served directly from DB ('kb')!
    await page.getByTestId('assistant-input').fill(uniqueQ);
    await page.getByTestId('assistant-send').click();

    await expect(assistantMsgs).toHaveCount(3, { timeout: 15_000 });
    await expect(assistantMsgs.nth(2)).toHaveAttribute('data-source', 'kb');

    // 4) Reload page & confirm history persisted
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByTestId('assistant-toggle').click();
    await expect(
      page
        .getByTestId('assistant-panel')
        .locator('[data-testid="chat-message"][data-role="assistant"]')
    ).toHaveCount(3);

    // 5) API security: unauthenticated PATCH / DELETE to chat messages must return 401
    const patchRes = await page.request.patch('/api/chat/messages/fake-id', {
      data: { content: 'hack' },
    });
    expect(patchRes.status()).toBe(401);

    const delRes = await page.request.delete('/api/chat/messages/fake-id');
    expect(delRes.status()).toBe(401);
  });

  test('3. Админ-панель (/admin): вход, правка контента, проверка базы AI (Audi Q8), CRUD Q&A, модерация чата и заявки', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/admin', { waitUntil: 'networkidle' });

    await page.getByTestId('admin-password-input').fill('e2e-admin-password');
    await page.getByTestId('admin-login-btn').click();
    await expect(page.getByTestId('tab-content')).toBeVisible();

    // Update Hero headline & verify on homepage
    const newHeadline = 'Инженерный автосервис APEX Ташкент';
    await page.getByTestId('hero-headline-input').fill(newHeadline);
    await page.getByTestId('save-content-btn').click();
    await expect(page.getByTestId('content-save-status')).toContainText('сохранён');

    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toContainText(newHeadline);

    // Return to /admin and check AI Knowledge Base
    await page.goto('/admin', { waitUntil: 'networkidle' });
    await page.getByTestId('tab-qa').click();
    await expect(page.locator('body')).toContainText('Audi Q8');

    // Create, edit, and delete an admin Q&A entry
    await page.getByTestId('new-qa-question').fill('Сколько стоит 3D сход-развал?');
    await page.getByTestId('new-qa-keywords').fill('развал, схождение');
    await page.getByTestId('new-qa-answer').fill('От 280 000 сум');
    await page.getByTestId('add-qa-btn').click();

    const createdCard = page
      .getByTestId('qa-entry-card')
      .filter({ hasText: 'Сколько стоит 3D сход-развал?' });
    await expect(createdCard).toBeVisible();

    await createdCard.getByTestId('qa-edit-btn').click();
    await page.getByTestId('qa-edit-answer').fill('От 290 000 сум');
    await page.getByTestId('qa-save-btn').click();
    await expect(createdCard).toContainText('От 290 000 сум');

    await createdCard.getByTestId('qa-delete-btn').click();
    await expect(createdCard).toHaveCount(0);

    // Chat Messages moderation in admin
    await page.getByTestId('tab-messages').click();
    const adminMessages = page.getByTestId('admin-chat-message');
    await expect(adminMessages.first()).toBeVisible();
    const initialMsgCount = await adminMessages.count();
    expect(initialMsgCount).toBeGreaterThanOrEqual(4);

    await adminMessages.first().getByTestId('admin-msg-edit-btn').click();
    await adminMessages
      .first()
      .getByTestId('admin-msg-edit-input')
      .fill('Ответ уточнён мастером техцентра');
    await adminMessages.first().getByTestId('admin-msg-save-btn').click();
    await expect(adminMessages.first()).toContainText(
      'Ответ уточнён мастером техцентра'
    );

    await adminMessages.first().getByTestId('admin-msg-delete-btn').click();
    await expect(adminMessages).toHaveCount(initialMsgCount - 1);

    // Bookings tab: verify test booking and update status
    await page.getByTestId('tab-bookings').click();
    const bookingCard = page
      .getByTestId('admin-booking-card')
      .filter({ hasText: 'Алишер Тест' });
    await expect(bookingCard).toBeVisible();
    await expect(bookingCard).toContainText('+998 (90) 555-44-33');

    await bookingCard.getByTestId('booking-status-select').selectOption('confirmed');
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByTestId('tab-bookings').click();
    await expect(
      page
        .getByTestId('admin-booking-card')
        .filter({ hasText: 'Алишер Тест' })
        .getByTestId('booking-status-select')
    ).toHaveValue('confirmed');
  });

  test('4. Telegram Mini App (/tg): адаптивность, запись в сервис и AI-чат без лишних меток', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/tg', { waitUntil: 'networkidle' });

    const tgOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(tgOverflow).toBeLessThanOrEqual(1);
    expect(await page.locator('body').innerText()).not.toMatch(
      /админка|панель администратора/i
    );
    await expect(page.locator('main')).toContainText('сум');

    // Booking inside /tg
    await page.getByTestId('tg-tab-booking').click();
    await page.getByTestId('tg-booking-name').fill('Тимур MiniApp');
    await page.getByTestId('tg-booking-phone').fill('917778899');
    await expect(page.getByTestId('tg-booking-phone')).toHaveValue('+998 (91) 777-88-99');
    await page.getByTestId('tg-booking-car').fill('Zeekr 001');
    await page.getByTestId('tg-booking-date').fill('2026-12-22');
    await page.getByTestId('tg-booking-submit').click();
    await expect(page.getByTestId('tg-booking-success')).toBeVisible();

    // Chat inside /tg
    await page.getByTestId('tg-tab-chat').click();
    await page.locator('input[placeholder*="Задайте вопрос"]').fill('Какая гарантия на работы?');
    await page.locator('button[aria-label="Отправить"]').click();
    await expect(page.locator('main')).toContainText('24 месяца', { timeout: 15_000 });
  });
});
