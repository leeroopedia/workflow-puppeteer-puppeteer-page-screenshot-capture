#!/usr/bin/env node

/**
 * Basic smoke tests for the screenshot capture workflow.
 *
 * Validates module loading, configuration, and device resolution without
 * requiring a real browser (no network or Chromium dependency).
 *
 * Usage:
 *   node tests/test-capture.js
 */

const assert = require('node:assert');
const path = require('node:path');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.log(`  FAIL  ${name}`);
    console.log(`        ${err.message}`);
  }
}

console.log('Running tests...\n');

// --- Config tests ---

test('loadConfig returns default values', () => {
  const { loadConfig } = require('../src/config');
  const cfg = loadConfig();
  assert.strictEqual(cfg.browser.headless, true);
  assert.strictEqual(cfg.screenshot.type, 'png');
  assert.strictEqual(cfg.navigation.waitUntil, 'networkidle2');
});

test('loadConfig merges overrides', () => {
  const { loadConfig } = require('../src/config');
  const cfg = loadConfig({ screenshot: { type: 'jpeg' } });
  assert.strictEqual(cfg.screenshot.type, 'jpeg');
  assert.strictEqual(cfg.screenshot.fullPage, false); // untouched default
});

// --- Device resolution tests ---

test('resolveDevice returns null for empty input', () => {
  const { resolveDevice } = require('../src/emulation/device');
  assert.strictEqual(resolveDevice(null), null);
  assert.strictEqual(resolveDevice(''), null);
});

test('resolveDevice finds built-in device "iPhone X"', () => {
  const { resolveDevice } = require('../src/emulation/device');
  const device = resolveDevice('iPhone X');
  assert.ok(device, 'Expected a device descriptor');
  assert.ok(device.viewport, 'Expected viewport property');
  assert.ok(device.userAgent, 'Expected userAgent property');
});

test('resolveDevice finds preset alias "iphone-x"', () => {
  const { resolveDevice } = require('../src/emulation/device');
  const device = resolveDevice('iphone-x');
  assert.ok(device, 'Expected a device descriptor via preset alias');
});

test('resolveDevice returns null for unknown device', () => {
  const { resolveDevice } = require('../src/emulation/device');
  assert.strictEqual(resolveDevice('Nonexistent Device 9000'), null);
});

test('listDevices returns a non-empty array', () => {
  const { listDevices } = require('../src/emulation/device');
  const devices = listDevices();
  assert.ok(Array.isArray(devices));
  assert.ok(devices.length > 0, 'Expected at least one device');
});

// --- Module export tests ---

test('src/index.js exports expected functions', () => {
  const api = require('../src/index');
  assert.strictEqual(typeof api.launchBrowser, 'function');
  assert.strictEqual(typeof api.closeBrowser, 'function');
  assert.strictEqual(typeof api.captureScreenshot, 'function');
  assert.strictEqual(typeof api.resolveDevice, 'function');
  assert.strictEqual(typeof api.loadConfig, 'function');
});

// --- Summary ---

console.log(`\nResults: ${passed} passed, ${failed} failed, ${passed + failed} total`);
process.exit(failed > 0 ? 1 : 0);
