// Reads and checks features/*.md (YAML front matter + Markdown notes), and joins
// each page to the style layers it covers. Files starting with "_" are skipped.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { ranges, zoomsOf } from './style.mjs';

const SEMVER = /^\d+\.\d+\.\d+$/;
export const PRODUCTS = ['GNC', 'JNC', 'ONC', 'TPC', 'JOG', 'TM'];
const GEOMETRY = ['point', 'curve', 'surface'];
const KEYS = ['name', 'since', 'revised', 'removed', 'changes', 'style', 'dps', 'views'];
const VIEW_KEYS = ['caption', 'at', 'overrides', 'styles'];
const DPS_KEYS = ['products', 'document', 'feature', 'attributes', 'geometry'];

// "zoom/lat/lon[/bearing[/pitch]]", or a viewer URL ending in "#zoom/lat/lon...".
export function parseCamera(at, tileserver) {
  let hash = String(at).trim();
  if (/^https?:/.test(hash)) {
    const u = new URL(hash);
    if (tileserver && u.host !== new URL(tileserver).host) throw new Error(`link is not on ${new URL(tileserver).host}: ${hash}`);
    hash = u.hash.replace(/^#/, '');
  }
  const n = hash.split('/').map(Number);
  if (n.length < 3 || n.length > 5 || n.some(Number.isNaN)) throw new Error(`"${at}" is not zoom/lat/lon[/bearing[/pitch]]`);
  const [zoom, lat, lon, bearing = 0, pitch = 0] = n;
  if (zoom < 0 || zoom > 22) throw new Error(`zoom ${zoom} is outside 0–22`);
  if (Math.abs(lat) > 85.06 || Math.abs(lon) > 180) throw new Error(`${lat}, ${lon} is not a valid lat, lon`);
  if (pitch < 0 || pitch > 85) throw new Error(`pitch ${pitch} is outside 0–85`);
  return { zoom, lat, lon, bearing, pitch, hash: [zoom, lat, lon, ...(bearing || pitch ? [bearing] : []), ...(pitch ? [pitch] : [])].join('/') };
}

// The images one page needs: <version>/<view number>-<STYLE>.webp for each version the
// feature is in (f.versions, newest first), plus a thumbnail from the newest version's first image.
// A style with no layers for the feature in that version gets no image (and no tab).
export function viewImages(f) {
  const out = [];
  for (const version of f.versions) {
    const inStyle = style => (f.byVersion?.[version]?.styles?.[style]?.length ?? 1) > 0;
    f.views.forEach((v, i) => v.styles.filter(inStyle).forEach(style => out.push({
      version, view: i, style, camera: v.cameras[style], file: `${version}/${i + 1}-${style}.webp`, thumb: out.length === 0,
    })));
  }
  return out;
}

const glob = g => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
// Layer patterns: a layer is kept if it matches any plain pattern (or there are none)
// and no "!" pattern.
function pick(layers, patterns = []) {
  const yes = patterns.filter(p => !p.startsWith('!')).map(glob), no = patterns.filter(p => p.startsWith('!')).map(p => glob(p.slice(1)));
  return layers.filter(l => (!yes.length || yes.some(r => r.test(l.id))) && !no.some(r => r.test(l.id)));
}

const zs = rs => rs.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i));

// The style layers a page covers in each style, and what they add up to.
// With { older: true } (an earlier version than the one published), entries that match
// nothing are not errors.
export function resolveStyle(f, analysis, styleNames, opts = {}) {
  const errors = [];
  const entries = f.style.map(e => (typeof e === 'string' ? { feature: e } : e));
  const out = { entries: [], styles: {} };
  for (const e of entries) {
    // An older version may not have the feature yet: the entry then simply matches nothing.
    if (e.feature && !analysis.features[e.feature] && opts.older) continue;
    if (e.feature && !analysis.features[e.feature]) { errors.push(`style: no layers in the styles have feature:name "${e.feature}"`); continue; }
    if (e.as && !analysis.features[e.as] && !opts.older) errors.push(`style: as: no layers in the styles have feature:name "${e.as}"`);
    const where = e.where ?? null;
    const sourceLayers = e.source_layer ? [].concat(e.source_layer) : null;
    const row = { feature: e.feature ?? null, as: e.as ?? null, name: e.name ?? null, codes: e.feature ? analysis.features[e.feature].codes : [], layers: e.layers ?? [], source_layer: sourceLayers, where, styles: {} };
    // Every combination of the "where" values, e.g. { subclass: [shingle, shoal] } → two.
    const combos = Object.entries(where ?? {}).reduce((acc, [k, v]) => acc.flatMap(c => [].concat(v).map(x => ({ ...c, [k]: x }))), [{}]);
    for (const sn of styleNames) {
      const pool = (analysis.layers[sn] ?? []).filter(l => (!e.feature || l.features.includes(e.feature)) && (!sourceLayers || sourceLayers.includes(l.source_layer)));
      let chosen = pick(pool, e.layers);
      if (where) {
        chosen = chosen.map(l => ({ ...l, zooms: ranges(combos.flatMap(c => zoomsOf(l.raw, c))) })).filter(l => l.zooms.length);
      }
      // "max_zoom": only up to this zoom level, e.g. a small-scale page whose larger scales other pages cover.
      if (e.max_zoom !== undefined) chosen = chosen.map(l => ({ ...l, zooms: ranges(zs(l.zooms).filter(z => z <= e.max_zoom)) })).filter(l => l.zooms.length);
      const sum = k => ranges(zs(chosen.filter(l => k(l.kind)).flatMap(l => l.zooms)));
      row.styles[sn] = { layers: chosen, drawn: sum(k => k === 'drawn'), icons: sum(k => k.startsWith('icon')), labels: sum(k => k.endsWith('label')) };
    }
    // Picked by layer name alone: if every tagged layer it picks (in any style) is tagged as
    // the same one feature, use that feature's FCODE, e.g. a feature tagged in one style
    // only. Not for attribute picks, which take part of a layer shared by other features.
    // Shown as another feature ("as"): e.g. road labels on bridges belong on the Bridge page
    // under Bridge's name and FCODE, not Road's.
    if (e.as) row.codes = analysis.features[e.as]?.codes ?? [];
    else if (!e.feature && !where) {
      const tags = styleNames.flatMap(sn => row.styles[sn].layers.map(l => l.features)).filter(fs => fs.length);
      const names = new Set(tags.flat());
      if (names.size === 1 && tags.every(fs => fs.length === 1)) row.codes = analysis.features[[...names][0]]?.codes ?? [];
    }
    if (styleNames.every(sn => !row.styles[sn].layers.length) && !opts.older) errors.push(`style: ${e.feature ? `"${e.feature}" ` : ''}${JSON.stringify(e.layers ?? [])} matches no layers`);
    out.entries.push(row);
  }
  for (const sn of styleNames) out.styles[sn] = [...new Set(out.entries.flatMap(r => r.styles[sn].layers.map(l => l.id)))];
  // What the renderer looks for in each style: these layers, drawing features with these attributes.
  out.checks = Object.fromEntries(styleNames.map(sn => [sn, out.entries.map(r => ({ ids: r.styles[sn].layers.map(l => l.id), where: r.where })).filter(c => c.ids.length)]));
  return { resolved: out, errors };
}

export function loadFeatures(dir, guide) {
  const errors = [], features = [];
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.md') && !f.startsWith('_')).sort()) {
    const id = file.replace(/\.md$/, '');
    const err = msg => errors.push(`features/${file}: ${msg}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) err('file name must be lowercase-with-dashes');
    const text = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r\n/g, '\n');
    const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) { err('must start with a --- front matter block'); continue; }
    let d;
    try { d = YAML.parse(m[1]) ?? {}; } catch (e) { err(`front matter is not valid YAML: ${e.message.split('\n')[0]}`); continue; }
    for (const k of Object.keys(d)) if (!KEYS.includes(k)) err(`unknown field "${k}" (allowed: ${KEYS.join(', ')})`);
    if (typeof d.name !== 'string' || !d.name.trim()) err('name is required');
    if (!SEMVER.test(d.since ?? '')) err('since must be a version like 1.0.0');
    for (const v of d.revised ?? []) if (!SEMVER.test(v)) err(`revised: "${v}" is not a version like 2.1.0`);
    if (d.removed !== undefined && !SEMVER.test(d.removed)) err('removed must be a version like 2.2.0');
    for (const c of d.changes ?? []) if (!SEMVER.test(c?.version ?? '') || typeof c?.note !== 'string') err('changes entries need { version: x.y.z, note: "..." }');
    if (!Array.isArray(d.style)) err('style must be a list (use [] if the styles do not tag this feature yet)');
    for (const e of d.style ?? []) {
      const ok = typeof e === 'string' || (e && typeof e === 'object' && (e.feature || e.layers || e.source_layer) &&
        Object.keys(e).every(k => ['feature', 'layers', 'source_layer', 'where', 'as', 'name', 'max_zoom'].includes(k)) &&
        (e.max_zoom === undefined || (Number.isInteger(e.max_zoom) && e.max_zoom >= 0 && e.max_zoom <= 22)) &&
        (e.as === undefined || typeof e.as === 'string') && (e.name === undefined || typeof e.name === 'string') &&
        (e.layers === undefined || (Array.isArray(e.layers) && e.layers.every(x => typeof x === 'string'))) &&
        (e.where === undefined || (typeof e.where === 'object' && !Array.isArray(e.where))));
      if (!ok) err(`style: ${JSON.stringify(e)} should be a feature name, or { feature, layers: ["pattern", "!pattern"], source_layer, where: { attribute: value or [values] }, as: "feature shown as", name: "row name", max_zoom: last zoom level }`);
    }
    for (const p of d.dps ?? []) {
      for (const k of Object.keys(p ?? {})) if (!DPS_KEYS.includes(k)) err(`dps: unknown field "${k}" (allowed: ${DPS_KEYS.join(', ')})`);
      if (!Array.isArray(p?.products) || !p.products.length || p.products.some(x => !PRODUCTS.includes(x))) err(`dps: products must be a list from ${PRODUCTS.join(', ')}`);
      for (const g of [].concat(p?.geometry ?? [])) if (!GEOMETRY.includes(g)) err(`dps: geometry "${g}" must be ${GEOMETRY.join(', ')}`);
    }
    if (!Array.isArray(d.views) || !d.views.length) err('views needs at least one view');
    const views = [];
    for (const [i, v] of (d.views ?? []).entries()) {
      const verr = msg => err(`views[${i + 1}]: ${msg}`);
      for (const k of Object.keys(v ?? {})) if (!VIEW_KEYS.includes(k)) verr(`unknown field "${k}" (allowed: ${VIEW_KEYS.join(', ')})`);
      const styles = v?.styles ?? guide.styles;
      for (const s of [...styles, ...Object.keys(v?.overrides ?? {})])
        if (!guide.styles.includes(s)) verr(`unknown style "${s}" (styles: ${guide.styles.join(', ')})`);
      const cameras = {};
      try {
        const base = parseCamera(v?.at, guide.tileserver);
        for (const s of styles) cameras[s] = v.overrides?.[s] ? parseCamera(v.overrides[s], guide.tileserver) : base;
      } catch (e) { verr(e.message); continue; }
      views.push({ caption: (v.caption || d.name || '').trim(), styles, cameras, at: String(v.at) });
    }
    features.push({
      id, name: d.name, since: d.since, revised: d.revised ?? [], removed: d.removed ?? null, changes: d.changes ?? [],
      style: d.style ?? [], dps: (d.dps ?? []).map(p => ({ ...p, geometry: [].concat(p.geometry ?? []) })),
      views, notes: m[2].trim(),
    });
  }
  const names = new Map();
  for (const f of features) { if (names.has(f.name)) errors.push(`features/${f.id}.md: same name as features/${names.get(f.name)}.md`); names.set(f.name, f.id); }
  return { features, errors };
}
