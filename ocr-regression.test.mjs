// Run offline with Node 22.13+ using node --test ocr-regression.test.mjs.
// Stub the browser imports and Deno entry point so no OCR credits are used.
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';

function load(paths, names, globals = {}) {
  const code = paths.map(path => stripTypeScriptTypes(readFileSync(new URL(path, import.meta.url), 'utf8'))
    .replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
  return runInNewContext(code + '\n({' + names + '})', globals);
}

const server = load(['supabase/functions/ocr/index.ts'],
  'applyLinkVotes,applyIfLinksPreserved,normalizeOcrSpacingArtifacts', { serve() {} });
const client = load(['src/utils/textValidation.ts','src/utils/ocrExtraction.ts'],
  'needsExactRead,consensusAddress,pickLinkConsensus,repairLinkTokens,validateExtractedText,looksLikeLinkLine');
const original = 'example.com/p/Example-0155035904971/';
const extra = original.replace('/p/', '/ip/');
const misread = original.replace('/p/', '/vp/').replace('01', 'Ol');

test('one differing read or three different readings cannot change the source', () => {
  for (const [a,b] of [[[extra], []], [[extra], [misread]], [[], [original + '7']]]) {
    const result = server.applyLinkVotes(original, a, b);
    assert.equal(result.voted, original);
    assert.equal(result.linkDisagreement, true);
  }
});

test('two agreeing readers can correct a path without adding a scheme or dropping a slash', () => {
  const result = server.applyLinkVotes(misread, [original], ['https://www.' + original]);
  assert.equal(result.voted, original);
  assert.equal(result.linkConsensus, true);
  assert.equal(server.applyIfLinksPreserved(original, extra), original);
});

test('similar IDs in different rows remain distinct', () => {
  const rows = original + '\n' + extra;
  assert.equal(server.applyLinkVotes(rows, [original], [original]).voted, rows);
  const mixed = 'https://example.com/123\n' + original;
  assert.equal(server.normalizeOcrSpacingArtifacts(mixed), mixed);
  assert.equal(client.repairLinkTokens(client.validateExtractedText(mixed)), mixed);
});

test('local reads must agree across different image variants', () => {
  const pass = (rawText, canvas = {}) => ({ rawText, rawConfidence: 90, canvas });
  const first = pass(original);
  assert.equal(client.consensusAddress([first,first]), null);
  assert.equal(client.consensusAddress([first,pass(original)]), original);
  assert.equal(client.consensusAddress([first,pass(original),pass(extra),pass(extra)]), null);
  assert.equal(client.pickLinkConsensus(original, [extra,extra,original].map(text => ({text,confidence:90}))), null);
});

test('leave prose, repeated words, prices, and mixed-case IDs alone', () => {
  const prose = 'chicken chicken $11.50 00192 I1l O0 B8 S5';
  assert.equal(client.repairLinkTokens(prose), prose);
  assert.equal(client.looksLikeLinkLine('Visit ' + original), false);
  assert.equal(client.repairLinkTokens('example.c0m/id/IlO01B8.c0m'), 'example.com/id/IlO01B8.c0m');
});

test('a dense URL or number requires corroboration at its original resolution', () => {
  assert.equal(client.needsExactRead('example.com/pg/Some-Page-615583904971', 175), true);
  assert.equal(client.needsExactRead('012345678910', 56), true);
  assert.equal(client.needsExactRead('A short sentence with words', 105), false);
  assert.equal(client.needsExactRead(original, 620), false);
});
