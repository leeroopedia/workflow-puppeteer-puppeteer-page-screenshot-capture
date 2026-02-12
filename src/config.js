/**
 * Configuration loader.
 *
 * Merges the default config file with any runtime overrides.
 */

const fs = require('node:fs');
const path = require('node:path');

const CONFIG_PATH = path.resolve(__dirname, '..', 'config', 'default.json');

/**
 * Load configuration, optionally merging runtime overrides.
 *
 * @param {object} [overrides] - Key/value overrides to merge on top of defaults.
 * @returns {object} Merged configuration object.
 */
function loadConfig(overrides = {}) {
  const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
  const defaults = JSON.parse(raw);
  return deepMerge(defaults, overrides);
}

/**
 * Recursively merge source into target (immutable — returns new object).
 *
 * @param {object} target
 * @param {object} source
 * @returns {object}
 */
function deepMerge(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      target[key] &&
      typeof target[key] === 'object' &&
      !Array.isArray(target[key])
    ) {
      result[key] = deepMerge(target[key], source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

module.exports = { loadConfig };
