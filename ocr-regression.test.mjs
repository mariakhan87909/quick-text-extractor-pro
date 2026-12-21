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

test('a dense URL or number is flagged for review at its original resolution', () => {
  assert.equal(client.needsExactRead('example.com/pg/Some-Page-615583904971', 175), true);
  assert.equal(client.needsExactRead('012345678910', 56), true);
  assert.equal(client.needsExactRead('A short sentence with words', 105), false);
  assert.equal(client.needsExactRead(original, 620), false);
});

// Exercise the public entry point with a tiny screenshot and mocked OCR
// services. A failed verification is different from an empty first read.
function readCrop(primary, verification) {
  class Image {
    naturalWidth = 145;
    naturalHeight = 30;
    set src(value) { this.onload(); }
  }
  class FileReader {
    readAsDataURL() { this.result = 'data:image/png;base64,AAAA'; this.onload(); }
  }
  const ocr = load(['src/utils/textValidation.ts', 'src/utils/ocrExtraction.ts'], 'extractTextFromImage', {
    Image, FileReader, File, AbortController, clearTimeout,
    setTimeout: (fn, ms) => setTimeout(fn, ms).unref(),
    URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
    document: { createElement: () => ({
      getContext: () => ({ fillRect() {}, drawImage() {} }),
      toBlob: cb => cb(new Blob(['png'])),
    }) },
    getApiSettings: async () => ({ googleVision: { enabled: true, apiKey: 'mock' } }),
    fetch: async () => ({ ok: true, json: async () => ({
      responses: [{ fullTextAnnotation: { text: primary } }],
    }) }),
    supabase: { functions: { invoke: async () => verification } },
  });
  return ocr.extractTextFromImage(new File(['test'], 'crop.webp'), () => {}, true, false, false, 'precision');
}

test('an unavailable or conflicting second read leaves an editable draft', async () => {
  for (const verification of [{ error: 402 }, { data: { text: misread } },
    { data: { text: extra, linkDisagreement: true } }]) {
    const result = await readCrop(original, verification);
    assert.equal(result.text, original);
    assert.equal(result.needsReview, true);
  }
  const id = '012345678901234567890123456789';
  assert.equal((await readCrop(id, { error: 429 })).text, id);
});

test('agreement clears the warning and confirmed corrections retain the first read', async () => {
  const match = await readCrop(original, { data: { text: original } });
  assert.equal(match.needsReview, false);
  const corrected = await readCrop(extra, { data: { text: original, linkConsensus: true } });
  assert.equal(corrected.text, original);
  assert.equal(corrected.rawText, extra);
  assert.equal(corrected.correctionsApplied, true);
});
