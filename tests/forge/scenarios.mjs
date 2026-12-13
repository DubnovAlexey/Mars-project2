// Что делает: сценарий станции Кузницы для Mars-project2 — кнопки камер марсохода переключаются, выбрана всегда одна.
// Запускает его WorldForge/station/scripts/lib/scenarios.mjs в Chromium и Safari (WebKit); путь задан в forge.json.
// Снимки NASA с локального адреса могут не прийти — сценарий проверяет кнопки, а не саму ленту.

const CAMERAS = ['Navcam', 'Hazcam', 'All cameras'];
const NASA_NOISE = /nasa|Failed to fetch|CORS|ERR_|Load failed|NetworkError|access control/i;

export default [
  {
    id: 'rover-cameras',
    title: 'Камеры марсохода: Navcam → Hazcam → All cameras, выбрана ровно одна',
    async run({ browser, siteUrl, check, watch }) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      const errors = watch(page);
      await page.goto(`${siteUrl}/rover.html`, { waitUntil: 'load' });
      const group = page.getByRole('group', { name: 'Rover cameras' });
      await group.getByRole('button').first().waitFor();
      const pressedNames = async () => group.locator('button[aria-pressed="true"]').allTextContents();

      check(JSON.stringify(await pressedNames()) === JSON.stringify(['All cameras']), `при загрузке выбрано: ${await pressedNames()}`);
      for (const name of CAMERAS) {
        await group.getByRole('button', { name, exact: true }).tap();
        const now = await pressedNames();
        check(now.length === 1 && now[0].trim() === name, `после «${name}» выбрано: ${now.join(', ') || 'ничего'}`);
        const filled = await group.locator('button.active').count();
        check(filled === 1, `после «${name}» залито кнопок: ${filled}`);
      }
      const real = errors.filter((text) => !NASA_NOISE.test(text));
      check(!real.length, `ошибки страницы: ${real.join('; ')}`);
      await context.close();
    },
  },
];
