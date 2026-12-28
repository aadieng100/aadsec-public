import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const platform = process.env.E2E_PLATFORM || 'local-linux-amd64';
if (!/^(linux-arm64|macos-arm64|local-linux-amd64)$/.test(platform)) throw new Error('Invalid E2E_PLATFORM');
const baseURL = process.env.E2E_BASE_URL || 'http://127.0.0.1:18423';
const origin = new URL(baseURL);
if (origin.protocol !== 'http:' || !['127.0.0.1', 'localhost', '::1'].includes(origin.hostname)) throw new Error('E2E_BASE_URL must be loopback HTTP');
const expectedVersion = process.env.EXPECTED_AGENT_VERSION || '0.7.3';
if (!/^\d+\.\d+\.\d+(?:[.-][0-9A-Za-z.-]+)?$/.test(expectedVersion)) throw new Error('Invalid expected version');
const evidence = process.env.E2E_EVIDENCE_DIR;
if (!evidence || !path.isAbsolute(evidence)) throw new Error('E2E_EVIDENCE_DIR must be absolute');
const projectDir = process.env.E2E_PROJECT_DIR || '';
fs.mkdirSync(evidence, { recursive: true, mode: 0o700 });
const results = { schema_version: '1', platform, expected_agent_version: expectedVersion, checks: [] };
const prefix = platform === 'macos-arm64' ? 'macos-' : '';
let browser;
let failed = false;
function record(name, ok, details = '', unproven = false) {
  const status = unproven ? 'NON PROUVÉ' : ok ? 'CONFORME' : 'ÉCART';
  results.checks.push({ name, status, details: String(details).slice(0, 180) });
  console.log(`${status} ${name}${details ? `: ${details}` : ''}`);
  if (!ok && !unproven) failed = true;
}
function assertCheck(condition, name, details = '') { record(name, !!condition, details); if (!condition) throw new Error(name); }
async function unproven(name, reason) { record(name, false, reason, true); }
async function screenshot(page, name) {
  await page.evaluate(() => {
    const secret = document.querySelector('meta[name="aadsec-token"]')?.getAttribute('content') || '';
    document.querySelector('meta[name="aadsec-token"]')?.setAttribute('content', '<masked>');
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) node.nodeValue = (node.nodeValue || '').replaceAll(secret, '<masked>').replace(/~\/[^\s<]+|(?:\/home|\/Users|\/private\/var|\/var\/folders|\/tmp)\/[^\s<]+/g, '<isolated-path>');
  });
  await page.screenshot({ path: path.join(evidence, `${prefix}${name}.png`), fullPage: true });
  assertCheck(fs.statSync(path.join(evidence, `${prefix}${name}.png`)).size > 1000, `capture ${name}`);
}
async function run() {
  browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {}), args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const consoleErrors = []; const pageErrors = [];
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push('console.error'); });
  page.on('pageerror', () => pageErrors.push('pageerror'));
  const response = await page.goto(baseURL + '/', { waitUntil: 'domcontentloaded' });
  assertCheck(response && response.status() === 200, 'GET / retourne 200');
  await page.locator('meta[name="aadsec-token"]').waitFor({ state: 'attached' });
  const token = await page.locator('meta[name="aadsec-token"]').getAttribute('content');
  assertCheck(!!token && token.length >= 16, 'meta aadsec-token présent');
  const headers = { 'X-AADSec-Token': token };
  const nav = name => page.getByRole('navigation', { name: 'Workspace' }).getByRole('button', { name });
  await page.getByRole('heading', { name: 'Overview', exact: true }).waitFor();
  await page.locator('.overview-view').waitFor();
  assertCheck((await page.locator('body').innerText()).includes(expectedVersion), 'Overview affiche la version agent attendue');
  const overviewBox = await page.locator('.overview-view').boundingBox();
  assertCheck(!!overviewBox && overviewBox.height > 200 && overviewBox.width > 500, 'Overview non vide');
  await screenshot(page, 'overview');
  const unauthenticated = await context.request.post(baseURL + '/api/fix/cancel', { data: {} });
  assertCheck(unauthenticated.status() === 403, 'CSRF fix cancel sans jeton = 403');
  const idle = await context.request.post(baseURL + '/api/fix/cancel', { headers, data: {} });
  assertCheck(idle.status() === 200 && (await idle.json()).cancelled === false, 'fix cancel authentifié au repos = 200 cancelled:false');
  const health = await context.request.get(baseURL + '/api/state', { headers });
  assertCheck(health.status() === 200, 'API protégée avec X-AADSec-Token = 200');
  for (const pages of ['2', '4']) {
    const exportPath = `/api/export?format=html&print=1&mode=executive&pages=${pages}`;
    const denied = await context.request.get(baseURL + exportPath);
    assertCheck(denied.status() === 403, `export exécutif ${pages}p sans jeton = 403`);
    const exported = await context.request.get(baseURL + exportPath, { headers });
    if (exported.status() === 200) {
      assertCheck((exported.headers()['content-security-policy'] || '').includes("script-src 'none'"), `CSP export ${pages}p interdit les scripts`);
      const html = await exported.text();
      assertCheck((html.match(/<section class="page executive-page"/g) || []).length === Number(pages) && !html.includes('<script'), `export ${pages}p a le bon nombre de pages sans script`);
    } else if ([401, 403].includes(exported.status())) {
      assertCheck(true, `export ${pages}p sans compte autorisé refusé proprement`, `HTTP ${exported.status()}`);
      await unproven(`export exécutif ${pages}p autorisé en Free`, 'Compte public de test absent; aucun secret injecté');
    } else { assertCheck(false, `export ${pages}p statut prévu 200/401/403`, `HTTP ${exported.status()}`); }
  }
  await nav(/^Findings\b/).click();
  await page.locator('[data-finding-id]').first().waitFor();
  assertCheck(await page.locator('[data-finding-id]').count() > 0, 'Findings chargés depuis le scan réel');
  const severity = page.getByRole('group', { name: 'Severity filter' });
  for (const priority of ['P0', 'P1']) {
    const button = severity.getByRole('button', { name: priority, exact: true });
    await button.click(); assertCheck(await button.getAttribute('aria-pressed') === 'true', `filtre ${priority} activé`);
  }
  for (const name of ['CISA KEV', 'EPSS ≥ 10%']) {
    const button = page.getByRole('button', { name, exact: true });
    await button.click(); assertCheck(await button.getAttribute('aria-pressed') === 'true', `filtre ${name} activé`);
    await button.click();
  }
  await severity.getByRole('button', { name: 'All', exact: true }).click();
  const group = page.getByRole('checkbox', { name: 'Group SCA by manifest', exact: true });
  await group.check();
  assertCheck(await group.isChecked(), 'Group SCA by manifest activé');
  const manifest = page.locator('.manifest-strip > button').first();
  if (await manifest.count()) { await manifest.click(); await page.locator('.manifest-filter-chip').waitFor(); assertCheck(true, 'filtre manifeste SCA appliqué'); }
  else assertCheck(false, 'filtre manifeste SCA disponible');
  await group.uncheck();
  if (await page.getByRole('button', { name: 'Reset filters', exact: true }).count()) await page.getByRole('button', { name: 'Reset filters', exact: true }).click();
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('SAST');
  await page.locator('[data-finding-id]').first().click();
  const inspector = page.getByTestId('finding-inspector');
  await inspector.waitFor();
  assertCheck((await inspector.innerText()).includes('SAST'), 'finding SAST sélectionné');
  await screenshot(page, 'findings');
  const preview = page.getByRole('button', { name: 'Preview AI context', exact: true });
  if (await preview.count()) {
    await preview.click(); const panel = page.getByTestId('fix-preview'); await panel.waitFor();
    await panel.getByRole('button', { name: 'Expand', exact: true }).click();
    await page.locator('.studio-ide-dialog').waitFor(); assertCheck(true, 'WYSIWYS Preview AI context et Expand');
    await screenshot(page, 'wysiwys');
    await page.locator('.studio-ide-dialog').getByRole('button', { name: 'Collapse', exact: true }).click();
    await page.getByTestId('fix-preview').getByRole('button', { name: 'Hide AI context', exact: true }).click();
  } else {
    const licenseResponse = await context.request.get(baseURL + '/api/license/status', { headers });
    const license = licenseResponse.ok() ? await licenseResponse.json() : {};
    assertCheck(license.activated !== true, 'Prévisualisation IA absente sans compte ou crédit');
    const findingID = await page.locator('[data-finding-id]').first().getAttribute('data-finding-id');
    const denied = await context.request.post(baseURL + '/api/fix/preview', { headers, data: { finding_id: findingID } });
    assertCheck(denied.status() === 401, 'Preview AI context anonyme refusée = 401');
    await unproven('WYSIWYS Preview AI context et Expand', 'Exige un compte autorisé; aucune licence fictive');
    await screenshot(page, 'wysiwys');
  }
  await nav('Attack Chains').click(); await page.locator('.chains-panel').waitFor();
  assertCheck((await page.locator('.chains-panel').innerText()).length > 30, 'Attack Chains rendu');
  await screenshot(page, 'chains');
  await nav('Patches & History').click(); await page.locator('.patches-layout').waitFor();
  assertCheck(await page.locator('.patches-layout').isVisible(), 'Patches & History rendu');
  await nav('MCP & Settings').click(); await page.locator('.settings-mcp-grid').waitFor();
  assertCheck(await page.locator('.settings-client-card').count() === 4, 'MCP & Settings affiche les quatre clients');
  if (platform === 'macos-arm64') {
    const claude = page.locator('.settings-client-card').filter({ has: page.getByRole('heading', { name: 'Claude Code', exact: true }) });
    await claude.getByRole('button', { name: 'Write configuration', exact: true }).click();
    await claude.locator('.settings-feedback.is-success').waitFor();
    assertCheck(!!projectDir && JSON.parse(fs.readFileSync(path.join(projectDir, '.mcp.json'), 'utf8')).mcpServers.aadsec, 'MCP Claude écrit dans le projet isolé');
    await page.reload({ waitUntil: 'domcontentloaded' }); await nav('MCP & Settings').click();
    const reloaded = page.locator('.settings-client-card').filter({ has: page.getByRole('heading', { name: 'Claude Code', exact: true }) });
    await reloaded.locator('.settings-status.is-ok').getByText('Configured', { exact: true }).waitFor(); assertCheck(true, 'badge Configured persiste après rechargement');
    const outside = process.env.E2E_SYMLINK_OUTSIDE; const home = process.env.HOME;
    assertCheck(!!outside && !!home, 'fixture symlink Antigravity initialisée');
    fs.mkdirSync(path.join(home, '.gemini', 'antigravity'), { recursive: true });
    const link = path.join(home, '.gemini', 'antigravity', 'mcp_config.json');
    try { fs.symlinkSync(outside, link); } catch (error) { if (error.code !== 'EEXIST') throw error; }
    const refused = await context.request.post(baseURL + '/api/mcp/connect', { headers, data: { client: 'antigravity', expected_project_dir: projectDir } });
    assertCheck(refused.status() === 409 && (await refused.json()).error_code === 'unsafe_target_path', 'symlink Antigravity non canonique refusé = 409');
    assertCheck(!fs.existsSync(outside), 'aucune écriture hors confinement');
  }
  await screenshot(page, 'mcp');
  assertCheck(consoleErrors.length === 0 && pageErrors.length === 0, 'zéro console.error et pageerror', `${consoleErrors.length}/${pageErrors.length}`);
}
try { await run(); } catch (error) { record('exécution Playwright complète', false, error instanceof Error ? error.message.replace(/(?:\/home|\/Users|\/tmp)\/[^\s]+/g, '<isolated-path>') : 'échec'); }
finally {
  if (browser) await browser.close();
  const serialized = JSON.stringify(results, null, 2) + '\n';
  if (/(?:\/home\/xander|\/Users\/|\/private\/var\/)/.test(serialized)) throw new Error('Chemin hôte détecté dans le résultat');
  fs.writeFileSync(path.join(evidence, `${platform}-results.json`), serialized, { mode: 0o600 });
  if (failed) process.exitCode = 1;
}
