/**
 * Screenshot capture logic.
 *
 * Orchestrates navigation, optional device emulation, and screenshot capture
 * for a single URL.
 */

const path = require('node:path');
const { launchBrowser, closeBrowser } = require('../browser/launcher');
const { applyEmulation } = require('../emulation/device');

/**
 * Capture a screenshot of a URL.
 *
 * This is the main workflow function. It:
 *   1. Launches a browser
 *   2. Opens a new page
 *   3. Optionally applies device emulation
 *   4. Navigates to the URL
 *   5. Takes a screenshot
 *   6. Closes the browser
 *
 * @param {object} options
 * @param {string} options.url - The URL to capture.
 * @param {string} [options.output='output/screenshot.png'] - Output file path.
 * @param {boolean} [options.fullPage=false] - Capture the full scrollable page.
 * @param {string} [options.device] - Device name for emulation (e.g. "iPhone X").
 * @param {'png'|'jpeg'|'webp'} [options.type='png'] - Image format.
 * @param {number} [options.quality] - Image quality (1-100, jpeg/webp only).
 * @param {boolean} [options.omitBackground=false] - Transparent background (png/webp).
 * @param {object} [options.clip] - Region to capture: { x, y, width, height }.
 * @param {string} [options.waitUntil='networkidle2'] - Navigation wait condition.
 * @param {number} [options.timeout=30000] - Navigation timeout in ms.
 * @param {object} [options.viewport] - Custom viewport: { width, height }.
 * @param {object} [options.browserOptions] - Additional Puppeteer launch options.
 * @returns {Promise<{path: string, size: number}>} Output file path and byte size.
 *
 * @example
 *   const result = await captureScreenshot({
 *     url: 'https://example.com',
 *     output: 'output/example.png',
 *     fullPage: true,
 *     device: 'iPhone X',
 *   });
 *   console.log(`Saved ${result.size} bytes to ${result.path}`);
 */
async function captureScreenshot(options) {
  const {
    url,
    output = 'output/screenshot.png',
    fullPage = false,
    device,
    type = 'png',
    quality,
    omitBackground = false,
    clip,
    waitUntil = 'networkidle2',
    timeout = 30000,
    viewport,
    browserOptions = {},
  } = options;

  if (!url) {
    throw new Error('A url is required.');
  }

  const outputPath = path.resolve(output);
  let browser;

  try {
    // Step 1: Launch browser
    browser = await launchBrowser(browserOptions);

    // Step 2: Create new page
    const page = await browser.newPage();

    // Step 3: Configure device emulation (optional)
    if (device) {
      await applyEmulation(page, device);
    } else if (viewport) {
      await page.setViewport(viewport);
    }

    // Step 4: Navigate to target URL
    await page.goto(url, { waitUntil, timeout });

    // Step 5: Capture screenshot
    const screenshotOptions = {
      path: outputPath,
      type,
      fullPage,
      omitBackground,
    };
    if (quality !== undefined && (type === 'jpeg' || type === 'webp')) {
      screenshotOptions.quality = quality;
    }
    if (clip) {
      screenshotOptions.clip = clip;
      screenshotOptions.fullPage = false; // clip overrides fullPage
    }

    const buffer = await page.screenshot(screenshotOptions);

    return { path: outputPath, size: buffer.length };
  } finally {
    // Step 6: Close browser
    await closeBrowser(browser);
  }
}

module.exports = { captureScreenshot };
