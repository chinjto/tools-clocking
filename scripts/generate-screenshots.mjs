import {mkdir, readFile, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const fixturePath = path.join(root, 'e2e/fixtures/screenshot-state.json');
const outputRoot = path.join(root, 'e2e/screenshots');

const scenarios = [
  {view: 'weekly', theme: 'dark', viewport: {width: 1440, height: 900}},
  {view: 'monthly', theme: 'dark', viewport: {width: 1440, height: 900}},
  {view: 'weekly', theme: 'light', viewport: {width: 1440, height: 900}},
  {view: 'monthly', theme: 'light', viewport: {width: 1440, height: 900}},
  {view: 'weekly', theme: 'dark', viewport: {width: 390, height: 844}},
  {view: 'monthly', theme: 'dark', viewport: {width: 390, height: 844}},
  {view: 'weekly', theme: 'light', viewport: {width: 390, height: 844}},
  {view: 'monthly', theme: 'light', viewport: {width: 390, height: 844}}
];

const fixture = JSON.parse(await readFile(fixturePath, 'utf8'));
const frozenNow = new Date(fixture.frozenNow).getTime();

const server = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['ng', 'serve', '--host', '127.0.0.1', '--port', '4300', '--configuration', 'development'],
  {
    cwd: root,
    stdio: 'ignore'
  }
);

try {
  await waitForServer('http://127.0.0.1:4300');
  await rm(outputRoot, {recursive: true, force: true});

  for (const scenario of scenarios) {
    const viewportLabel = `${scenario.viewport.width}x${scenario.viewport.height}`;
    const destination = path.join(
      outputRoot,
      viewportLabel,
      scenario.theme
    );

    await mkdir(destination, {recursive: true});

    const browser = await chromium.launch({headless: true});
    const context = await browser.newContext({
      viewport: scenario.viewport,
      deviceScaleFactor: 1,
      reducedMotion: 'reduce'
    });

    await context.addInitScript(
      ({state, now, theme}) => {
        const RealDate = Date;
        class MockDate extends RealDate {
          constructor(...args) {
            if (args.length === 0) {
              super(now);
              return;
            }
            super(...args);
          }
          static now() {
            return now;
          }
        }

        globalThis.Date = MockDate;

        localStorage.setItem(
          'tool-clocking:settings',
          JSON.stringify({...state.settings, themePreference: theme})
        );
        localStorage.setItem('tool-clocking:weeks', JSON.stringify(state.weeks));
        localStorage.setItem(
          'tool-clocking:reportingConfiguration',
          JSON.stringify(state.reportingConfiguration)
        );
        localStorage.setItem('tool-clocking:onboarding-acknowledged', 'true');

        addEventListener('DOMContentLoaded', () => {
          const styles = document.createElement('style');
          styles.innerHTML = `*{transition:none !important;animation:none !important}`;
          document.head?.append(styles);
        });
      },
      {
        state: fixture,
        now: frozenNow,
        theme: scenario.theme
      }
    );

    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4300', {waitUntil: 'networkidle'});
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole('heading', {name: 'Clocking'}).waitFor();

    if (scenario.view === 'monthly') {
      await page.getByRole('button', {name: 'Monthly'}).click();
      await page.getByRole('heading', {name: /Weekly breakdown/i}).waitFor();
    } else {
      await page.getByRole('heading', {name: /Week /i}).waitFor();
    }

    await page.screenshot({
      path: path.join(destination, `${scenario.view}.png`)
    });

    await context.close();
    await browser.close();
  }
} finally {
  server.kill('SIGTERM');
}

async function waitForServer(url) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch {}

    await delay(500);
  }

  throw new Error('Unable to start Angular development server for screenshots.');
}
