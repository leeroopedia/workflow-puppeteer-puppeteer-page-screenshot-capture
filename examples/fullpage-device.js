/**
 * Full-page screenshot with device emulation.
 *
 * Captures the entire scrollable page as it appears on an iPhone X.
 *
 * Usage:
 *   node examples/fullpage-device.js
 */

const { captureScreenshot } = require('../src/capture/screenshot');

(async () => {
  const result = await captureScreenshot({
    url: 'https://example.com',
    output: 'output/fullpage-iphone-x.png',
    fullPage: true,
    device: 'iPhone X',
  });
  console.log(`Saved to ${result.path} (${result.size} bytes)`);
})();
