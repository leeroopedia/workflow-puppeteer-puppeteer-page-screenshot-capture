/**
 * Browser lifecycle management.
 *
 * Handles launching and closing the headless browser instance.
 */

const puppeteer = require('puppeteer');

/**
 * Launch a headless Chromium browser.
 *
 * @param {object} [options] - Puppeteer LaunchOptions overrides.
 * @param {boolean|string} [options.headless=true] - Run in headless mode.
 * @param {string[]} [options.args] - Additional browser CLI arguments.
 * @param {string} [options.executablePath] - Path to a custom browser binary.
 * @returns {Promise<import('puppeteer').Browser>} The launched browser instance.
 *
 * @example
 *   const browser = await launchBrowser({ headless: true });
 */
async function launchBrowser(options = {}) {
  const defaults = {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  };
  const merged = { ...defaults, ...options };
  const browser = await puppeteer.launch(merged);
  return browser;
}

/**
 * Close a browser instance and release resources.
 *
 * @param {import('puppeteer').Browser} browser - The browser to close.
 * @returns {Promise<void>}
 */
async function closeBrowser(browser) {
  if (browser) {
    await browser.close();
  }
}

module.exports = { launchBrowser, closeBrowser };
