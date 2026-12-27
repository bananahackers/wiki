// Search core shared by the build (index generation, tests) and the browser (src/pages/search.js.ts
// serves this file with the `export` keywords removed). It must stay plain ES5: KaiOS 2.5 runs it.
// No let/const, arrow functions, template literals, classes or newer built-ins.

// Letters and digits we keep: ASCII, Latin-1/Extended, Greek, Cyrillic, Hebrew, Arabic, Devanagari,
// kana and common CJK. Everything else separates words. (No \p{...}: Gecko 48 can't parse it.)
var hasOwn = Object.prototype.hasOwnProperty;

// Term sets are plain objects: only own keys count (not "constructor", or Gecko's "watch").
function isTerm(terms, word) {
  return hasOwn.call(terms, word);
}

// Filler words dropped from a query when it has other words ("how to install whatsapp").
var STOP = { a: 1, an: 1, and: 1, are: 1, as: 1, at: 1, be: 1, by: 1, can: 1, do: 1, does: 1, for: 1,
  from: 1, how: 1, i: 1, in: 1, is: 1, it: 1, me: 1, my: 1, of: 1, on: 1, or: 1, the: 1, to: 1, what: 1,
  with: 1, you: 1 };

var WORD = /[a-z0-9\u00df-\u00f6\u00f8-\u00ff\u0100-\u024f\u0370-\u03ff\u0400-\u04ff\u0590-\u05ff\u0600-\u06ff\u0900-\u097f\u3040-\u30ff\u4e00-\u9fff]+/g;

/** Lowercase and strip accents (e.g. e-acute -> e) where the engine can. */
export function bhNormalize(text) {
  var s = String(text).toLowerCase();
  if (!/[^\x00-\x7f]/.test(s)) return s; // ASCII: nothing to strip (fast path)
  if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return s;
}

/** Split text into search terms: words of 2+ characters, or any word containing a digit. */
export function bhTokenize(text) {
  var words = bhNormalize(text).match(WORD) || [];
  var out = [];
  for (var i = 0; i < words.length; i++) {
    if (words[i].length > 1 || /[0-9]/.test(words[i])) out.push(words[i]);
  }
  return out;
}

/** True if a and b differ by at most one insert, delete, substitution or swap of neighbours. */
function within1(a, b) {
  var la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  var i = 0, j = 0, edits = 0;
  while (i < la && j < lb) {
    if (a.charAt(i) === b.charAt(j)) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (la === lb && i + 1 < la && a.charAt(i) === b.charAt(j + 1) && a.charAt(i + 1) === b.charAt(j)) {
      i += 2; j += 2; continue; // swapped neighbours ("jailbraek")
    }
    if (la > lb) i++;
    else if (lb > la) j++;
    else { i++; j++; }
  }
  return edits + (la - i) + (lb - j) <= 1;
}


/** First index in the sorted array `keys` whose value is >= q. */
function lowerBound(keys, q) {
  var lo = 0, hi = keys.length;
  while (lo < hi) {
    var mid = (lo + hi) >> 1;
    if (keys[mid] < q) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Search a prebuilt index { d: [[url, title, snippet, section], ...], t: { term: [doc, score, ...] } }.
 * Filler words (to, how, the, ...) are dropped when the query has other words. A query word
 * matches a term exactly (weight 1), as a prefix from 3 characters (0.6) or, for words of 5+
 * letters without digits, with one typo or swapped pair of letters (0.4); model numbers like
 * "6310" never match fuzzily, since one digit off is a different phone.
 * Pages containing all query words come first. If there are none (natural-language or
 * non-English queries), pages matching the most words are returned instead, with all = false.
 * Returns up to `limit` results: { doc, score, all }, best first. `results.terms` maps each
 * index term that matched to the number of the query word it matched (for highlighting).
 */
export function bhSearch(index, query, limit) {
  var all0 = bhTokenize(query);
  var words = [];
  for (var s0 = 0; s0 < all0.length; s0++) if (!hasOwn.call(STOP, all0[s0])) words.push(all0[s0]);
  if (!words.length) words = all0; // only filler words: search for them anyway
  words = words.slice(0, 10); // long pastes: the first 10 words are plenty
  if (!words.length) return [];
  var keys = index._keys || (index._keys = Object.keys(index.t).sort());
  var perWord = [];
  var matched = {};
  for (var w = 0; w < words.length; w++) {
    var q = words[w];
    var scores = {};
    var add = function (term, weight) {
      var p = index.t[term];
      matched[term] = w;
      for (var k = 0; k < p.length; k += 2) {
        var s = p[k + 1] * weight;
        if (!(p[k] in scores) || scores[p[k]] < s) scores[p[k]] = s;
      }
    };
    var found = false;
    // Prefixes from 3 characters (shorter words like "to" or "3" match exactly only).
    if (q.length >= 3) {
      for (var i = lowerBound(keys, q); i < keys.length; i++) {
        if (keys[i].indexOf(q) !== 0) break;
        add(keys[i], keys[i] === q ? 1 : 0.6);
        found = true;
      }
    } else if (hasOwn.call(index.t, q)) {
      add(q, 1);
      found = true;
    }
    // Typos from 5 letters (shorter words collide with too many others, e.g. come/combo).
    if (!found && q.length >= 5 && !/[0-9]/.test(q)) {
      for (var f = 0; f < keys.length; f++) {
        if (keys[f].charAt(0) === q.charAt(0) && within1(q, keys[f])) add(keys[f], 0.4);
      }
    }
    perWord.push(scores);
  }
  // doc -> { score, count } over all words
  var hits = {};
  for (var p2 = 0; p2 < perWord.length; p2++) {
    for (var doc in perWord[p2]) {
      var h = hits[doc] || (hits[doc] = { score: 0, count: 0 });
      h.score += perWord[p2][doc];
      h.count++;
    }
  }
  var results = [];
  var best = 0;
  for (var d in hits) if (hits[d].count > best) best = hits[d].count;
  var all = best === words.length;
  for (var d2 in hits) {
    // all words matched: only those pages; otherwise rank by number of words, then score
    if (all ? hits[d2].count === best : best > 0) results.push({ doc: +d2, score: hits[d2].score, count: hits[d2].count, all: all });
  }
  results.sort(function (a, b) { return b.count - a.count || b.score - a.score || a.doc - b.doc; });
  results = results.slice(0, limit || 50);
  for (var r = 0; r < results.length; r++) delete results[r].count;
  results.terms = matched;
  return results;
}

// Same letters as WORD, any case, for finding words in displayed text.
var WORD_ANY_CASE = new RegExp(WORD.source, 'gi');

/**
 * Split `text` into [piece, isMatch] parts, marking the words whose normalized form is one of
 * `terms` (e.g. results.terms from bhSearch).
 */
export function bhHighlightParts(text, terms) {
  var parts = [];
  var last = 0;
  var m;
  WORD_ANY_CASE.lastIndex = 0;
  while ((m = WORD_ANY_CASE.exec(text))) {
    if (!isTerm(terms, bhNormalize(m[0]))) continue;
    if (m.index > last) parts.push([text.slice(last, m.index), false]);
    parts.push([m[0], true]);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push([text.slice(last), false]);
  return parts;
}

/**
 * About `size` characters of `text` around its first word in `terms`, cut at word boundaries,
 * with an ellipsis where text was cut. Returns null if no word matches.
 */
export function bhExcerpt(text, terms, size) {
  var m;
  WORD_ANY_CASE.lastIndex = 0;
  while ((m = WORD_ANY_CASE.exec(text)) && !isTerm(terms, bhNormalize(m[0]))) {}
  if (!m) return null;
  var start = Math.max(0, m.index - Math.floor(size / 3));
  var end = Math.min(text.length, start + size);
  start = Math.max(0, end - size);
  if (start > 0 && text.charAt(start - 1) !== ' ') {
    var space = text.indexOf(' ', start);
    if (space >= 0 && space < m.index) start = space + 1;
  }
  if (end < text.length) { var cut = text.lastIndexOf(' ', end); if (cut > m.index) end = cut; }
  return (start > 0 ? '\u2026' : '') + text.slice(start, end) + (end < text.length ? '\u2026' : '');
}

/** Number of different query words (values of `terms`, see bhSearch) found in `text`. */
export function bhCountWords(text, terms) {
  var seen = {}, n = 0, m, w;
  WORD_ANY_CASE.lastIndex = 0;
  while ((m = WORD_ANY_CASE.exec(text))) {
    w = bhNormalize(m[0]);
    if (isTerm(terms, w) && !hasOwn.call(seen, terms[w])) { seen[terms[w]] = true; n++; }
  }
  return n;
}
