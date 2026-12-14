import { createInterface } from 'node:readline';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { calculate } = require('./lib.js');

const args = process.argv.slice(2);
const lines = args.length ? [args.join(' ')] : createInterface({ input: process.stdin });

const EMPTY = new Set(['-', '{}', '']);

for await (const line of lines) {
  if (!line.trim()) continue;
  const [mode, ...rest] = line.trim().split(/\s+/);
  const sets = rest.map(token => (EMPTY.has(token) ? '' : token));
  try {
    const result = calculate(mode, sets);
    if (result.members) {
      console.log('OK', result.members.length ? result.members.join(',') : '{}');
    } else {
      console.log('OK', ...result.numbers.map(value => String(value)));
    }
  } catch (error) {
    console.log('ERROR', error.message);
  }
}
