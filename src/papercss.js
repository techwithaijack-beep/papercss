import fs from 'node:fs';

function escapeRegExp(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function asRegExp(query) { return query instanceof RegExp ? query : new RegExp(escapeRegExp(String(query)), 'i'); }
function normalizeText(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
function center(node) { return { x: (node.x1 + node.x2) / 2, y: (node.y1 + node.y2) / 2 }; }
function distance(a, b) { const ac = center(a); const bc = center(b); return Math.hypot(ac.x - bc.x, ac.y - bc.y); }
function overlap1D(a1, a2, b1, b2) { return Math.max(0, Math.min(a2, b2) - Math.max(a1, b1)); }
function byReadingOrder(a, b) { if (Math.abs(a.y1 - b.y1) > 6) return a.y1 - b.y1; return a.x1 - b.x1; }

export class PaperSelection {
  constructor(page, items) { this.page = page; this.items = [...items].sort(byReadingOrder); }
  get length() { return this.items.length; }
  textContent() { return this.items.map((item) => item.text).join(' ').replace(/\s+/g, ' ').trim(); }
  first() { return this.items[0] || null; }
  toJSON() { return this.items.map(({ id, text, x1, y1, x2, y2, page, lineId }) => ({ id, text, x1, y1, x2, y2, page, lineId })); }
  above(anchor, tolerance = 0) { return this.page._spawn(this.items.filter((item) => anchor.items.some((target) => item.y2 <= target.y1 - tolerance))); }
  below(anchor, tolerance = 0) { return this.page._spawn(this.items.filter((item) => anchor.items.some((target) => item.y1 >= target.y2 + tolerance))); }
  leftOf(anchor, tolerance = 0) { return this.page._spawn(this.items.filter((item) => anchor.items.some((target) => item.x2 <= target.x1 - tolerance))); }
  rightOf(anchor, tolerance = 0) { return this.page._spawn(this.items.filter((item) => anchor.items.some((target) => item.x1 >= target.x2 + tolerance))); }
  sameLineAs(anchor, tolerance = 8) { return this.page._spawn(this.items.filter((item) => anchor.items.some((target) => overlap1D(item.y1, item.y2, target.y1 - tolerance, target.y2 + tolerance) > 0))); }
  near(anchor, maxDistance = 120) { return this.page._spawn(this.items.filter((item) => anchor.items.some((target) => distance(item, target) <= maxDistance))); }
  closestTo(anchor, limit = 1) { const scored = this.items.map((item) => ({ item, score: Math.min(...anchor.items.map((target) => distance(item, target))) })).sort((a, b) => a.score - b.score).slice(0, limit).map((entry) => entry.item); return this.page._spawn(scored); }
  line() { const lineIds = new Set(this.items.map((item) => item.lineId)); return this.page._spawn(this.page.items.filter((item) => lineIds.has(item.lineId))); }
  union(other) { const ids = new Set([...this.items, ...other.items].map((item) => item.id)); return this.page._spawn(this.page.items.filter((item) => ids.has(item.id))); }
}

export class PaperPage {
  constructor(meta, items) { this.meta = meta; this.items = items.sort(byReadingOrder); }
  static fromLiteParseFile(filePath, pageNumber = 1) { return PaperPage.fromLiteParse(JSON.parse(fs.readFileSync(filePath, 'utf8')), pageNumber); }
  static fromLiteParse(raw, pageNumber = 1) {
    const page = raw.pages.find((entry) => entry.page === pageNumber) || raw.pages[0];
    if (!page) throw new Error('No pages found in OCR payload');
    const items = (page.textItems || []).map((item, index) => ({
      id: `${page.page}-${index}`,
      page: page.page,
      text: normalizeText(item.text),
      x1: item.x,
      y1: item.y,
      x2: item.x + item.width,
      y2: item.y + item.height,
      width: item.width,
      height: item.height,
      fontSize: item.fontSize,
      lineId: `${page.page}-${Math.round(item.y / 6)}`
    })).filter((item) => item.text);
    return new PaperPage({ page: page.page, width: page.width, height: page.height, text: page.text }, items);
  }
  all() { return this._spawn(this.items); }
  text(query) { const regex = asRegExp(query); return this._spawn(this.items.filter((item) => regex.test(item.text))); }
  phrase(query) {
    const regex = asRegExp(query);
    const groups = new Map();
    for (const item of this.items) { const lineItems = groups.get(item.lineId) || []; lineItems.push(item); groups.set(item.lineId, lineItems); }
    const hits = [];
    for (const lineItems of groups.values()) { const joined = lineItems.map((item) => item.text).join(' ').replace(/\s+/g, ' ').trim(); if (regex.test(joined)) hits.push(...lineItems); }
    return this._spawn(hits);
  }
  _spawn(items) { const unique = new Map(); for (const item of items) unique.set(item.id, item); return new PaperSelection(this, [...unique.values()]); }
}

export function describeSelection(selection) { return { count: selection.length, text: selection.textContent(), items: selection.toJSON() }; }
