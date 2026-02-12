/**
 * Basic screenshot example.
 *
 * Captures a simple viewport-sized PNG screenshot of a web page.
 *
 * Usage:
 *   node examples/basic.js
 */

const { captureScreenshot } = require('../src/capture/screenshot');

(async () => {
  const result = await captureScreenshot({
    url: 'https://example.com',
    output: 'output/basic-example.png',
  });
  console.log(`Saved to ${result.path} (${result.size} bytes)`);
})();
