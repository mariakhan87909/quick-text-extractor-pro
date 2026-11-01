import { test } from 'node:test';
import { strictEqual } from 'node:assert';
import { resolvePageAlias } from './resolvePageAlias';

const routes = { '/contact': 'same contact page', '/es/merge-pdf': 'same Spanish PDF page' };
test('changed single-segment slug opens the same original page', async () => {
  strictEqual(await resolvePageAlias('/contact-us', routes, async () => '/contact'), 'same contact page');
});
test('changed localized slug opens the same localized page', async () => {
  strictEqual(await resolvePageAlias('/es/unir-pdf/', routes, async () => '/es/merge-pdf'), 'same Spanish PDF page');
});
test('repeated renames still open the original page', async () => {
  const aliases: Record<string, string> = { '/contact-new': '/contact-us', '/contact-us': '/contact' };
  strictEqual(await resolvePageAlias('/contact-new', routes, async p => aliases[p] ?? null), 'same contact page');
});
test('unknown or cyclic aliases never resolve to another page', async () => {
  strictEqual(await resolvePageAlias('/unknown', routes, async () => null), null);
  strictEqual(await resolvePageAlias('/loop', routes, async () => '/loop'), null);
});