#!/usr/bin/env node

/**
 * Screenshot capture CLI entry point.
 *
 * Usage:
 *   node scripts/capture.js --url https://example.com
 *   node scripts/capture.js --url https://example.com --full-page --output output/full.png
 *   node scripts/capture.js --url https://example.com --device "iPhone X"
 *   node scripts/capture.js --list-devices
 */

const { parseArgs } = require('node:util');
const path = require('node:path');
const { captureScreenshot } = require('../src/capture/screenshot');
const { listDevices } = require('../src/emulation/device');

const options = {
  url:             { type: 'string',  short: 'u' },
  output:          { type: 'string',  short: 'o' },
  'full-page':     { type: 'boolean', default: false },
  device:          { type: 'string',  short: 'd' },
  type:            { type: 'string',  short: 't', default: 'png' },
  quality:         { type: 'string',  short: 'q' },
  'wait-until':    { type: 'string',  default: 'networkidle2' },
  timeout:         { type: 'string',  default: '30000' },
  'viewport-width':  { type: 'string' },
  'viewport-height': { type: 'string' },
  'omit-background': { type: 'boolean', default: false },
  'list-devices':  { type: 'boolean', default: false },
  help:            { type: 'boolean', short: 'h', default: false },
};

const { values: args } = parseArgs({ options, allowPositionals: false });

if (args.help) {
  printUsage();
  process.exit(0);
}

if (args['list-devices']) {
  const devices = listDevices();
  console.log('Available devices:\n');
  devices.forEach((d) => console.log(`  ${d}`));
  console.log(`\nTotal: ${devices.length} devices`);
  process.exit(0);
}

if (!args.url) {
  console.error('Error: --url is required.\n');
  printUsage();
  process.exit(1);
}

(async () => {
  const captureOptions = {
    url: args.url,
    output: args.output || `output/screenshot.${args.type || 'png'}`,
    fullPage: args['full-page'],
    device: args.device,
    type: args.type || 'png',
    omitBackground: args['omit-background'],
    waitUntil: args['wait-until'] || 'networkidle2',
    timeout: parseInt(args.timeout || '30000', 10),
  };

  if (args.quality) {
    captureOptions.quality = parseInt(args.quality, 10);
  }

  if (args['viewport-width'] && args['viewport-height']) {
    captureOptions.viewport = {
      width: parseInt(args['viewport-width'], 10),
      height: parseInt(args['viewport-height'], 10),
    };
  }

  try {
    console.log(`Capturing screenshot of ${captureOptions.url} ...`);
    const result = await captureScreenshot(captureOptions);
    console.log(`Screenshot saved to ${result.path} (${result.size} bytes)`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
})();

function printUsage() {
  console.log(`
Usage: node scripts/capture.js [options]

Required:
  --url, -u <url>              URL to capture

Options:
  --output, -o <path>          Output file path (default: output/screenshot.png)
  --full-page                  Capture the full scrollable page
  --device, -d <name>          Device to emulate (e.g. "iPhone X")
  --type, -t <format>          Image format: png, jpeg, webp (default: png)
  --quality, -q <1-100>        Image quality (jpeg/webp only)
  --wait-until <event>         Navigation wait: load, domcontentloaded,
                               networkidle0, networkidle2 (default: networkidle2)
  --timeout <ms>               Navigation timeout in ms (default: 30000)
  --viewport-width <px>        Custom viewport width
  --viewport-height <px>       Custom viewport height
  --omit-background            Transparent background (png/webp)
  --list-devices               List all available device names
  --help, -h                   Show this help message
  `.trim());
}
