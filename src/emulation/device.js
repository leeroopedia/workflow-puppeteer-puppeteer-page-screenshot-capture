/**
 * Device emulation helpers.
 *
 * Resolves device descriptors from Puppeteer's built-in catalog or custom
 * presets defined in config/devices.json.
 */

const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer');

const DEVICES_CONFIG_PATH = path.resolve(__dirname, '..', '..', 'config', 'devices.json');

/**
 * Resolve a device descriptor by name.
 *
 * Looks up the name in the local presets file first. If the preset value is a
 * string, it's treated as an alias into Puppeteer's KnownDevices catalog. If
 * it's an object, it's returned directly as a device descriptor.
 *
 * @param {string} name - Device name or preset alias (e.g. "iPhone X", "iphone-x").
 * @returns {object|null} Device descriptor with `viewport` and `userAgent`, or null if not found.
 *
 * @example
 *   const device = resolveDevice('iPhone X');
 *   // => { viewport: { width: 375, ... }, userAgent: '...' }
 */
function resolveDevice(name) {
  if (!name) return null;

  // Check local presets
  const presets = loadPresets();
  if (presets[name]) {
    const preset = presets[name];
    if (typeof preset === 'string') {
      return puppeteer.KnownDevices[preset] || null;
    }
    return preset;
  }

  // Check Puppeteer's built-in catalog directly
  return puppeteer.KnownDevices[name] || null;
}

/**
 * List all available device names (built-in + custom presets).
 *
 * @returns {string[]}
 */
function listDevices() {
  const presets = loadPresets();
  const builtIn = Object.keys(puppeteer.KnownDevices);
  const custom = Object.keys(presets);
  return [...new Set([...custom, ...builtIn])].sort();
}

/**
 * Apply device emulation to a page.
 *
 * @param {import('puppeteer').Page} page - Target page.
 * @param {string} deviceName - Device name to emulate.
 * @returns {Promise<void>}
 * @throws {Error} If the device name cannot be resolved.
 */
async function applyEmulation(page, deviceName) {
  const device = resolveDevice(deviceName);
  if (!device) {
    throw new Error(
      `Unknown device "${deviceName}". Run with --list-devices to see available options.`
    );
  }
  await page.emulate(device);
}

/** @returns {object} Presets map from config/devices.json */
function loadPresets() {
  try {
    const raw = fs.readFileSync(DEVICES_CONFIG_PATH, 'utf-8');
    return JSON.parse(raw).presets || {};
  } catch {
    return {};
  }
}

module.exports = { resolveDevice, listDevices, applyEmulation };
