import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findHabits, toTemplate } from '../src/index.js';

test('relative paths use one placeholder with either separator', () => {
  for (const path of ['src/app/main.js', 'lib/date.ts', '../notes.md', 'src/app/bin', 'docker/Dockerfile']) {
    assert.equal(toTemplate('open ' + path), 'open {path}');
    assert.equal(toTemplate('open ' + path.replaceAll('/', '\\')), 'open {path}');
  }
});

test('relative paths in different folders share a habit and keep their original values', () => {
  const paths = ['src\\app\\main.js', 'lib\\tools\\index.js', 'test/unit/main.js'];
  const entries = paths.map((path, time) => ({ text: 'open ' + path, time }));
  const habits = findHabits(entries, { now: 3, minUses: 3 });
  assert.equal(habits.length, 1);
  assert.equal(habits[0].text, 'open {path}');
  assert.deepEqual(habits[0].values.path, paths.reverse());
});

test('literal escapes and prose stay text alongside relative paths', () => {
  assert.equal(toTemplate('use \\n and/or \\t in src\\app\\main.js'), 'use \\n and/or \\t in {path}');
  assert.equal(toTemplate('see "src\\app\\main.js" and https://example.org/main.js at 1.2.3'), 'see {text} and {url} at {version}');
});
