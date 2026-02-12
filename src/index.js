/**
 * Public API for the screenshot capture workflow.
 *
 * @module workflow-puppeteer-page-screenshot-capture
 */

const { launchBrowser, closeBrowser } = require('./browser/launcher');
const { captureScreenshot } = require('./capture/screenshot');
const { resolveDevice } = require('./emulation/device');
const { loadConfig } = require('./config');

module.exports = {
  launchBrowser,
  closeBrowser,
  captureScreenshot,
  resolveDevice,
  loadConfig,
};
