// What the Claude Code status line prints for the JSON Claude Code pipes to it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../claude-code/statusline-context.sh', import.meta.url));
const GREEN = '\u001b[38;2;166;227;161m', YELLOW = '\u001b[38;2;249;226;175m', RESET = '\u001b[0m';
const line = (input) => execFileSync('sh', [script], { input: JSON.stringify(input), encoding: 'utf8' }).trimEnd();

test('below 100K tokens the bar is green and shows tokens, model and effort', () => {
  const out = line({
    model: { display_name: 'Some Model' },
    effort: { level: 'high' },
    context_window: {
      context_window_size: 1000000,
      current_usage: { input_tokens: 2000, cache_creation_input_tokens: 3000, cache_read_input_tokens: 37000 },
    },
  });
  assert.equal(out, `${GREEN}▕░░░░░░░░░░▏ 42K${RESET} Some Model · high`);
});

test('from 100K tokens the bar turns yellow, whatever the window size', () => {
  const out = line({ model: { display_name: 'Some Model' }, context_window: { context_window_size: 200000, used_percentage: 60 } });
  assert.equal(out, `${YELLOW}▕██████░░░░▏ 120K${RESET} Some Model`);
});

test('before the first message, with no usage yet, it prints an empty bar', () => {
  assert.equal(line({}), `${GREEN}▕░░░░░░░░░░▏ 0K${RESET} `.trimEnd());
});
