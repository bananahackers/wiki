// Run with: pnpm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { authorSlug, pageAuthors } from './authors.mjs';

test('author slugs: accents, đ, punctuation', () => {
  assert.equal(authorSlug('Bùi Minh Đức'), 'bui-minh-duc');
  assert.equal(authorSlug('Farooq Karimi Zadeh'), 'farooq-karimi-zadeh');
  assert.equal(authorSlug('louis.villedieu'), 'louis-villedieu');
  assert.equal(authorSlug('dr_buhu'), 'dr-buhu');
  assert.equal(authorSlug('4Omin'), '4omin');
  assert.throws(() => authorSlug('...'), /add an alias/);
});

test('page authors: aliases merged, hidden names dropped, no duplicates', () => {
  assert.deepEqual(pageAuthors(['cyan2048', 'Cyan', 'jm']), ['Cyan', 'jm']);
  assert.deepEqual(pageAuthors(['Administrator']), []);
  assert.deepEqual(pageAuthors(['constructor']), ['constructor']);
});
