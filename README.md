# Puppeteer Page Screenshot Capture

> Capture screenshots of web pages with device emulation, full-page support, and configurable output formats using Puppeteer.

## Overview

### What is this?

A ready-to-use workflow for taking screenshots of web pages using [Puppeteer](https://pptr.dev). It launches a headless browser, navigates to a URL, optionally emulates a mobile or tablet device, and saves a screenshot to disk. Supports single captures, batch processing, and programmatic usage.

### Why use this?

Taking reliable, repeatable screenshots of web pages requires handling browser lifecycle, device viewports, navigation timing, and output configuration. This workflow packages all of that into a single CLI command or function call, so you can focus on *which* pages to capture rather than *how* to capture them.

### When to use this?

- **Visual regression testing** — capture baseline screenshots and compare after changes
- **Content monitoring** — periodically screenshot pages to detect visual drift
- **Preview thumbnails** — generate page thumbnails for dashboards or link previews
- **Device-specific rendering** — verify how a page looks on iPhone, iPad, Pixel, etc.
- **Archival** — save visual snapshots of web content at a point in time

---

## Quick Start

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- npm or yarn
- ~400 MB disk space for the Chromium binary (downloaded automatically by Puppeteer)

### Installation

```bash
git clone https://github.com/leeroopedia/workflow-puppeteer-puppeteer-page-screenshot-capture.git
cd workflow-puppeteer-puppeteer-page-screenshot-capture
npm install
```

### Basic Usage

```bash
# Capture a simple screenshot
node scripts/capture.js --url https://example.com

# Full-page screenshot
node scripts/capture.js --url https://example.com --full-page

# Emulate an iPhone X
node scripts/capture.js --url https://example.com --device "iPhone X" --output output/mobile.png

# JPEG with quality setting
node scripts/capture.js --url https://example.com --type jpeg --quality 80 --output output/page.jpg
```

---

## Project Structure

```
workflow-puppeteer-puppeteer-page-screenshot-capture/
├── README.md
├── package.json
├── config/
│   ├── default.json           # Default browser, navigation, and screenshot settings
│   └── devices.json           # Custom device presets and aliases
├── src/
│   ├── index.js               # Public API exports
│   ├── config.js              # Configuration loader with deep merge
│   ├── browser/
│   │   └── launcher.js        # Browser launch and close
│   ├── capture/
│   │   └── screenshot.js      # Core screenshot workflow orchestration
│   └── emulation/
│       └── device.js          # Device resolution and emulation helpers
├── scripts/
│   ├── capture.js             # Single-URL CLI entry point
│   └── batch-capture.js       # Batch capture from a JSON job file
├── examples/
│   ├── basic.js               # Minimal screenshot example
│   ├── fullpage-device.js     # Full-page + device emulation example
│   └── batch-jobs.json        # Sample batch job file
├── tests/
│   └── test-capture.js        # Smoke tests (config, device resolution, exports)
├── output/                    # Default screenshot output directory
│   └── .gitkeep
└── .gitignore
```

**Why this structure?** The workflow is a browser automation utility, so files are organized by responsibility: `browser/` handles the Chromium lifecycle, `capture/` contains the screenshot orchestration, and `emulation/` manages device descriptors. Config is separated from code so settings can be tweaked without editing source files. `scripts/` provides ready-made CLI entry points, while `src/` exposes a programmatic API for integration into other projects.

---

## Configuration

### Default Settings (`config/default.json`)

| Section | Parameter | Description | Default |
|---------|-----------|-------------|---------|
| `browser.headless` | Headless mode | Run without visible window | `true` |
| `browser.args` | Browser args | Chromium CLI flags | `["--no-sandbox"]` |
| `navigation.waitUntil` | Wait condition | When to consider the page loaded | `"networkidle2"` |
| `navigation.timeout` | Timeout | Max wait for navigation (ms) | `30000` |
| `screenshot.type` | Image format | `png`, `jpeg`, or `webp` | `"png"` |
| `screenshot.fullPage` | Full page | Capture entire scrollable content | `false` |
| `screenshot.omitBackground` | Transparent BG | Omit default white background | `false` |
| `emulation.device` | Device name | Puppeteer device to emulate | `null` |
| `emulation.viewport` | Viewport size | `{ width, height }` | `1280x720` |

### Device Presets (`config/devices.json`)

Short aliases for common devices. Use them with `--device`:

| Alias | Maps To |
|-------|---------|
| `iphone-x` | iPhone X |
| `iphone-14` | iPhone 14 Pro Max |
| `ipad` | iPad Pro 11 |
| `pixel-5` | Pixel 5 |
| `galaxy-s9` | Galaxy S9+ |
| `desktop-hd` | 1920x1080 custom viewport |
| `desktop-4k` | 3840x2160 custom viewport |

You can also pass any name from Puppeteer's built-in device catalog directly (e.g. `--device "Galaxy S5"`). Run `node scripts/capture.js --list-devices` to see all available devices.

---

## Detailed Usage

### CLI: Single Screenshot

```bash
node scripts/capture.js [options]
```

| Flag | Description |
|------|-------------|
| `--url, -u` | **(required)** URL to capture |
| `--output, -o` | Output file path |
| `--full-page` | Capture full scrollable page |
| `--device, -d` | Device name for emulation |
| `--type, -t` | Image format: `png`, `jpeg`, `webp` |
| `--quality, -q` | Image quality 1-100 (jpeg/webp) |
| `--wait-until` | Navigation wait event |
| `--timeout` | Navigation timeout (ms) |
| `--viewport-width` | Custom viewport width (px) |
| `--viewport-height` | Custom viewport height (px) |
| `--omit-background` | Transparent background |
| `--list-devices` | Print all device names |
| `--help, -h` | Show help |

### CLI: Batch Capture

Process multiple URLs from a JSON file, reusing a single browser instance:

```bash
node scripts/batch-capture.js --input examples/batch-jobs.json --output-dir output/batch
```

Job file format:
```json
[
  { "url": "https://example.com", "output": "home.png" },
  { "url": "https://example.com", "output": "home-mobile.png", "device": "iPhone X", "fullPage": true }
]
```

### Programmatic API

```js
const { captureScreenshot } = require('./src/capture/screenshot');

const result = await captureScreenshot({
  url: 'https://example.com',
  output: 'output/example.png',
  fullPage: true,
  device: 'iPhone X',
});

console.log(result.path, result.size);
```

---

## Development

### Running Tests

```bash
node tests/test-capture.js
```

Tests validate configuration loading, device resolution, and module exports without launching a real browser.

### Syntax Check

```bash
node --check src/**/*.js scripts/*.js
```

---

## Workflow Steps (Reference)

This implementation follows a 6-step workflow:

1. **Launch Browser** — Start a headless Chromium instance via `puppeteer.launch()`
2. **Create New Page** — Open a fresh browser tab with `browser.newPage()`
3. **Configure Device Emulation** — Optionally apply device viewport/user-agent with `page.emulate(device)`
4. **Navigate to Target URL** — Load the page with `page.goto(url, { waitUntil })`
5. **Capture Screenshot** — Save the rendered page with `page.screenshot(options)`
6. **Close Browser** — Release resources with `browser.close()`

---

## References

- [Puppeteer Documentation](https://pptr.dev)
- [Puppeteer API Reference](https://pptr.dev/api)
- [Puppeteer GitHub Repository](https://github.com/puppeteer/puppeteer)
- [Puppeteer Known Devices](https://pptr.dev/api/puppeteer.knowndevices)

---

## License

Apache-2.0
