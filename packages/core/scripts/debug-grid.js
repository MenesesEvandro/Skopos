
import { UtilityEngine } from '../lib/core/utility-engine.js';
import { TemplateProcessor } from '../lib/core/template-processor.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config = {
    components: { prefix: '' },
    seeds: {},
    layout: { breakpoints: { md: '768px' } }
};

// Point directly to src/templates to match what we think is happening
const templatesPath = path.resolve(__dirname, '../src/templates');
console.log(`Debug: Loading templates from ${templatesPath}`);

const processor = new TemplateProcessor(config, templatesPath);
const engine = new UtilityEngine(config, processor);

console.log('--- Checking Layout Pattern Content ---');
const pattern = processor.loadPattern('layout.css');
console.log(pattern.substring(0, 500)); // Print first 500 chars

console.log('\n--- Generating Layout Utilities ---');
const output = engine.generateLayoutUtilities('');
console.log(output);
