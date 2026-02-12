#!/usr/bin/env node

/**
 * Batch screenshot capture.
 *
 * Reads a JSON file containing an array of capture jobs and processes them
 * sequentially, reusing a single browser instance for efficiency.
 *
 * Usage:
 *   node scripts/batch-capture.js --input jobs.json
 *   node scripts/batch-capture.js --input jobs.json --output-dir output/batch
 *
 * Job file format (jobs.json):
 *   [
 *     { "url": "https://example.com", "output": "example.png" },
 *     { "url": "https://example.com", "output": "example-mobile.png", "device": "iPhone X", "fullPage": true }
 *   ]
 */

const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { launchBrowser, closeBrowser } = require('../src/browser/launcher');
const { applyEmulation } = require('../src/emulation/device');

const options = {
  input:      { type: 'string', short: 'i' },
  'output-dir': { type: 'string', short: 'o', default: 'output' },
  help:       { type: 'boolean', short: 'h', default: false },
};

const { values: args } = parseArgs({ options, allowPositionals: false });

if (args.help || !args.input) {
  console.log(`
Usage: node scripts/batch-capture.js [options]

Required:
  --input, -i <file>       JSON file with capture jobs

Options:
  --output-dir, -o <dir>   Base directory for outputs (default: output)
  --help, -h               Show this help message
  `.trim());
  process.exit(args.help ? 0 : 1);
}

(async () => {
  const inputPath = path.resolve(args.input);
  const outputDir = path.resolve(args['output-dir']);

  if (!fs.existsSync(inputPath)) {
    console.error(`Error: input file not found: ${inputPath}`);
    process.exit(1);
  }

  fs.mkdirSync(outputDir, { recursive: true });

  const jobs = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
  console.log(`Processing ${jobs.length} capture job(s)...\n`);

  let browser;
  try {
    browser = await launchBrowser();
    let completed = 0;

    for (const job of jobs) {
      const page = await browser.newPage();
      try {
        if (job.device) {
          await applyEmulation(page, job.device);
        } else if (job.viewport) {
          await page.setViewport(job.viewport);
        }

        await page.goto(job.url, {
          waitUntil: job.waitUntil || 'networkidle2',
          timeout: job.timeout || 30000,
        });

        const outputPath = path.join(outputDir, job.output || `screenshot-${completed + 1}.png`);
        const screenshotOpts = {
          path: outputPath,
          type: job.type || 'png',
          fullPage: job.fullPage || false,
          omitBackground: job.omitBackground || false,
        };
        if (job.quality !== undefined) {
          screenshotOpts.quality = job.quality;
        }

        const buffer = await page.screenshot(screenshotOpts);
        completed++;
        console.log(`  [${completed}/${jobs.length}] ${job.url} -> ${outputPath} (${buffer.length} bytes)`);
      } catch (err) {
        completed++;
        console.error(`  [${completed}/${jobs.length}] FAILED ${job.url}: ${err.message}`);
      } finally {
        await page.close();
      }
    }

    console.log(`\nDone. ${completed} job(s) processed.`);
  } finally {
    await closeBrowser(browser);
  }
})();
