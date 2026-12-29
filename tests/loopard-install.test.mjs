import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';

const script = readFileSync(new URL('../assets/js/loopard-install.js', import.meta.url), 'utf8');

function setup(clipboard) {
  const code = { textContent: 'npx skills add h-4vok/loopard --skill loopard -a codex' };
  const button = { hidden: true, addEventListener: vi.fn() };
  const status = { textContent: '' };
  const range = { selectNodeContents: vi.fn() };
  const selection = { removeAllRanges: vi.fn(), addRange: vi.fn() };
  const elements = { code, '.install-copy': button, '.install-status': status };

  runInNewContext(script, {
    navigator: { clipboard },
    document: {
      querySelectorAll: () => [{ querySelector: (selector) => elements[selector] }],
      createRange: () => range,
    },
    window: { getSelection: () => selection },
  });

  const [[event, click]] = button.addEventListener.mock.calls;
  expect(event).toBe('click');
  return { button, click, code, range, selection, status };
}

it('copies the exact visible command and reports success', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  const { button, click, code, selection, status } = setup({ writeText });

  expect(button.hidden).toBe(false);
  await click();

  expect(writeText).toHaveBeenCalledWith(code.textContent);
  expect(status.textContent).toBe('Copied.');
  expect(selection.addRange).not.toHaveBeenCalled();
});

it.each([
  ['denied', { writeText: vi.fn().mockRejectedValue(new Error('Permission denied')) }],
  ['unavailable', undefined],
])('selects the command for manual copying when clipboard access is %s', async (_, clipboard) => {
  const { click, code, range, selection, status } = setup(clipboard);

  await click();

  expect(range.selectNodeContents).toHaveBeenCalledWith(code);
  expect(selection.addRange).toHaveBeenCalledWith(range);
  expect(status.textContent).toContain('Copy the selected text manually.');
});
