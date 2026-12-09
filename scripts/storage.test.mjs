import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const sourcePath = path.resolve(import.meta.dirname, '../src/utils/storage.ts');
const tsCode = fs.readFileSync(sourcePath, 'utf8');
const jsCode = ts.transpileModule(tsCode, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

const mod = { exports: {} };
vm.runInNewContext(jsCode, { module: mod, exports: mod.exports });
const { parseStoredAchievements, parseStoredCounts } = mod.exports;

test('parseStoredCounts rejects malformed, negative, or non-integer payloads', () => {
  assert.deepEqual({ ...parseStoredCounts(null) }, { totalBlames: 0, selfBlames: 0 });
  assert.deepEqual({ ...parseStoredCounts('{bad json') }, { totalBlames: 0, selfBlames: 0 });
  assert.deepEqual({ ...parseStoredCounts('42') }, { totalBlames: 0, selfBlames: 0 });
  assert.deepEqual({ ...parseStoredCounts('{"totalBlames": -5, "selfBlames": "abc"}') }, {
    totalBlames: 0,
    selfBlames: 0,
  });
  assert.deepEqual({ ...parseStoredCounts('{"totalBlames": 7, "selfBlames": 99}') }, {
    totalBlames: 7,
    selfBlames: 7,
  });
});

test('parseStoredAchievements ignores unknown keys and invalid timestamps', () => {
  const known = ['first-blame', 'easter-egg'];
  assert.deepEqual({ ...parseStoredAchievements('[]', known) }, {});
  assert.deepEqual(
    { ...parseStoredAchievements('{"first-blame": 1700000000, "unknown": 123, "easter-egg": -1}', known) },
    { 'first-blame': 1700000000 },
  );
});
