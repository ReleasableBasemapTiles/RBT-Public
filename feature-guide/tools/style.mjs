// What the RBT styles say about each feature, read from RBT_<x>_<y>_<z>/style/.
//
// Every layer carries metadata."feature:info": { "feature:name", "feature:code" }
// (both may be lists, for a layer that draws several features). For each feature
// name this collects its layers in each style, the zoom levels at which they draw,
// their filters in readable form, and which versions changed them.
import fs from 'node:fs';
import path from 'node:path';

const MAX_Z = 22;
const U = Symbol('unknown'); // depends on feature attributes, so unknown here
// Attributes taken as known while evaluating (a page's "where"); others stay unknown.
let KNOWN = {};

// Evaluate a style expression at zoom z, with feature attributes unknown.
// Returns a value, or U when the result depends on the feature.
function ev(e, z) {
  if (!Array.isArray(e)) return e;
  const [op, ...a] = e;
  if (typeof op !== 'string') return e;
  const all = xs => xs.map(x => ev(x, z));
  const same = vals => (vals.every(v => v !== U && JSON.stringify(v) === JSON.stringify(vals[0])) ? vals[0] : U);
  switch (op) {
    case 'zoom': return z;
    case 'literal': return a[0];
    case 'get': if (typeof a[0] === 'string' && a.length === 1 && a[0] in KNOWN) return KNOWN[a[0]]; return U;
    case 'has': if (a[0] in KNOWN) return true; return U;
    case '!has': if (a[0] in KNOWN) return false; return U;
    case 'in': case '!in': case 'geometry-type': case 'id':
    case 'properties': case 'feature-state': case 'length': case 'to-string': case 'to-number':
    case 'downcase': case 'upcase': case 'concat': case 'slice': case 'index-of':
      return U;
    case '!': { const v = ev(a[0], z); return v === U ? U : !v; }
    case 'all': { const v = all(a); return v.includes(false) ? false : v.includes(U) ? U : true; }
    case 'any': { const v = all(a); return v.includes(true) ? true : v.includes(U) ? U : false; }
    case 'none': { const v = all(a); return v.includes(true) ? false : v.includes(U) ? U : true; }
    case '==': case '!=': case '<': case '>': case '<=': case '>=': {
      const [x, y] = all(a.slice(0, 2));
      if (x === U || y === U) return U;
      return { '==': x === y, '!=': x !== y, '<': x < y, '>': x > y, '<=': x <= y, '>=': x >= y }[op];
    }
    case 'match': {
      const input = ev(a[0], z), pairs = a.slice(1, -1), fallback = a[a.length - 1];
      if (input === U) return same([...pairs.filter((_, i) => i % 2).map(o => ev(o, z)), ev(fallback, z)]);
      for (let i = 0; i < pairs.length; i += 2) {
        const labels = Array.isArray(pairs[i]) ? pairs[i] : [pairs[i]];
        if (labels.includes(input)) return ev(pairs[i + 1], z);
      }
      return ev(fallback, z);
    }
    case 'case': {
      const outs = [];
      for (let i = 0; i + 1 < a.length; i += 2) {
        const c = ev(a[i], z);
        if (c === true) { outs.push(ev(a[i + 1], z)); return outs.length === 1 ? outs[0] : same(outs); }
        if (c === U) outs.push(ev(a[i + 1], z));
      }
      outs.push(ev(a[a.length - 1], z));
      return outs.length === 1 ? outs[0] : same(outs);
    }
    case 'step': {
      const input = ev(a[0], z);
      const outs = [a[1], ...a.slice(2).filter((_, i) => i % 2)];
      if (input === U) return same(outs.map(o => ev(o, z)));
      let out = a[1];
      for (let i = 2; i < a.length; i += 2) if (input >= a[i]) out = a[i + 1];
      return ev(out, z);
    }
    case 'interpolate': case 'interpolate-hcl': case 'interpolate-lab': {
      const input = ev(a[1], z), stops = a.slice(2);
      const outs = stops.filter((_, i) => i % 2).map(o => ev(o, z));
      if (input === U || outs.includes(U)) return U;
      if (outs.some(o => typeof o !== 'number')) return same(outs);
      if (input <= stops[0]) return outs[0];
      for (let i = 0; i + 2 < stops.length; i += 2) {
        if (input <= stops[i + 2]) { const t = (input - stops[i]) / (stops[i + 2] - stops[i]); return outs[i / 2] + t * (outs[i / 2 + 1] - outs[i / 2]); }
      }
      return outs[outs.length - 1];
    }
    case 'coalesce': { for (const x of a) { const v = ev(x, z); if (v === U) return U; if (v !== null && v !== undefined) return v; } return null; }
    default: return U;
  }
}

const OPACITY = { fill: ['fill-opacity'], line: ['line-opacity'], circle: ['circle-opacity'], 'fill-extrusion': ['fill-extrusion-opacity'], symbol: ['text-opacity', 'icon-opacity'] };

function kindOf(l) {
  if (l.type !== 'symbol') return 'drawn';
  return l.layout?.['icon-image'] ? (l.layout?.['text-field'] ? 'icon and label' : 'icon') : 'label';
}

// Integer zoom levels at which a layer can draw something, for features with the
// attributes in `known` (others unknown).
export function zoomsOf(l, known = {}) {
  KNOWN = known;
  try { return zoomsOf_(l); } finally { KNOWN = {}; }
}

// The zoom levels the tiles carry each source layer at, from the tileserver's TileJSON:
// { source: { layer: [min, max] } }, max null when the layer is in the source's deepest
// tiles (they are overzoomed, so it draws at every zoom above). A layer is not drawn
// where its data is not in the tiles.
let DATA_ZOOMS = {};
export function setDataZooms(z) { DATA_ZOOMS = z ?? {}; }

// Classes that start later than their source layer (guide.yml's data_from):
// { source layer: { attribute: { zoom: [values] or "*" } } }. Applies when the
// attribute's value is known, i.e. a page picks the class with "where".
let DATA_FROM = {};
export function setDataFrom(d) { DATA_FROM = d ?? {}; }
function classStart(l) {
  let start = 0;
  for (const [attr, groups] of Object.entries(DATA_FROM[l['source-layer']] ?? {})) {
    if (!(attr in KNOWN)) continue;
    const entries = Object.entries(groups).map(([z, v]) => [Number(z), v]);
    const hit = entries.find(([, v]) => Array.isArray(v) && v.includes(KNOWN[attr])) ?? entries.find(([, v]) => v === '*');
    if (hit) start = Math.max(start, hit[0]);
  }
  return start;
}

function zoomsOf_(l) {
  if (l.layout?.visibility === 'none') return [];
  const out = [];
  const [dmin, dmax] = DATA_ZOOMS[l.source]?.[l['source-layer']] ?? [0, null];
  const cmin = classStart(l);
  for (let z = 0; z <= MAX_Z; z++) {
    if (z < (l.minzoom ?? 0) || z >= (l.maxzoom ?? 24)) continue;
    if (z < dmin || z < cmin || (dmax !== null && z > dmax)) continue;
    if (l.filter !== undefined && ev(l.filter, z + 0.001) === false) continue;
    const ops = (OPACITY[l.type] ?? []).map(p => l.paint?.[p]).filter(v => v !== undefined).map(v => ev(v, z + 0.001));
    if (ops.length && ops.every(o => o === 0)) continue;
    out.push(z);
  }
  return out;
}

export function ranges(zs) {
  const out = [];
  for (const z of [...new Set(zs)].sort((a, b) => a - b)) {
    const r = out[out.length - 1];
    if (r && z === r[1] + 1) r[1] = z; else out.push([z, z]);
  }
  return out;
}

// A filter written out for people: "brunnel = bridge · subclass ∈ {tertiary}".
const ATTR = e => (Array.isArray(e) && e[0] === 'get' ? e[1] : null);
const list = v => (Array.isArray(v) ? v : [v]);
export function readable(e) {
  if (!Array.isArray(e)) return JSON.stringify(e);
  const [op, ...a] = e;
  const r = x => readable(x);
  switch (op) {
    case 'all': return a.map(r).join(' · ');
    case 'any': return '(' + a.map(r).join(' or ') + ')';
    case '!': return 'not ' + r(a[0]);
    case 'has': return `has ${a[0]}`;
    case '!has': return `no ${a[0]}`;
    case '==': case '!=': case '<': case '>': case '<=': case '>=': {
      const sym = { '==': '=', '!=': '≠', '<=': '≤', '>=': '≥' }[op] ?? op;
      const l = ATTR(a[0]) ?? (Array.isArray(a[0]) && a[0][0] === 'zoom' ? 'zoom' : r(a[0]));
      return `${l} ${sym} ${Array.isArray(a[1]) ? r(a[1]) : a[1]}`;
    }
    case 'in': return `${ATTR(a[0]) ?? r(a[0])} ∈ {${list(a[1]?.[0] === 'literal' ? a[1][1] : a.slice(1)).join(', ')}}`;
    case 'match': {
      const attr = ATTR(a[0]) ?? r(a[0]);
      const pairs = a.slice(1, -1), fallback = a[a.length - 1];
      const yes = [], no = [], other = [];
      for (let i = 0; i < pairs.length; i += 2) {
        if (pairs[i + 1] === true) yes.push(...list(pairs[i]));
        else if (pairs[i + 1] === false) no.push(...list(pairs[i]));
        else other.push(`${list(pairs[i]).join(', ')}: ${r(pairs[i + 1])}`);
      }
      // ["match", x, [a, b], false, true]: anything but a, b
      if (fallback === true && !yes.length && !other.length) return no.length ? (no.length === 1 ? `${attr} ≠ ${no[0]}` : `${attr} ∉ {${no.join(', ')}}`) : 'any';
      const parts = [];
      if (yes.length) parts.push(yes.length === 1 ? `${attr} = ${yes[0]}` : `${attr} ∈ {${yes.join(', ')}}`);
      for (const o of other) parts.push(`${attr} = ${o}`);
      if (fallback === true) parts.push(`other ${attr}`);
      return parts.length > 1 ? '(' + parts.join(' or ') + ')' : parts[0];
    }
    case 'step':
      if (Array.isArray(a[0]) && a[0][0] === 'zoom') {
        const steps = [];
        for (let i = 2; i < a.length; i += 2) steps.push(`${r(a[i + 1])} from ZL ${a[i]}`);
        return a[1] === false && steps.length === 1 && a[3] === true ? `from ZL ${a[2]}` : `[${r(a[1])}, ${steps.join(', ')}]`;
      }
      return `step(${r(a[0])})`;
    case 'get': return a[0];
    case 'zoom': return 'zoom';
    case 'literal': return JSON.stringify(a[0]);
    default: return JSON.stringify(e).slice(0, 160);
  }
}

const usesZoom = v => JSON.stringify(v ?? null).includes('["zoom"]');

function loadStyles(styleDir, names) {
  const out = {};
  for (const n of names) out[n] = JSON.parse(fs.readFileSync(path.join(styleDir, `RBT-${n}`, 'style.json'), 'utf8'));
  return out;
}

const infoOf = l => {
  const fi = l.metadata?.['feature:info'];
  if (!fi) return [];
  const names = list(fi['feature:name']), codes = list(fi['feature:code'] ?? []);
  return names.map((n, i) => ({ name: String(n).trim(), code: String(codes[i] ?? codes[0] ?? '').trim() }));
};

const VERSION_DIR = /^RBT_(\d+)_(\d+)_(\d+)$/;
export function styleVersions(repo) {
  return fs.readdirSync(repo).filter(d => VERSION_DIR.test(d) && fs.existsSync(path.join(repo, d, 'style')))
    .map(d => d.replace(VERSION_DIR, '$1.$2.$3'))
    .sort((a, b) => a.split('.').map(Number).reduce((c, x, i) => c || x - b.split('.').map(Number)[i], 0));
}
const dirOf = (repo, v) => path.join(repo, `RBT_${v.replaceAll('.', '_')}`, 'style');

// Everything the guide needs from the styles of `version`, keyed by feature name.
export function analyse(repo, version, styleNames) {
  const styles = loadStyles(dirOf(repo, version), styleNames);
  const features = {};
  const untagged = {};
  const layers = {}; // every drawing layer, by style, in drawing order
  for (const [sn, s] of Object.entries(styles)) {
    for (const l of s.layers) {
      if (l.type === 'background' || l.type === 'hillshade' || l.type === 'raster') continue;
      const infos = infoOf(l);
      const zooms = zoomsOf(l);
      const layer = {
        id: l.id, type: l.type, kind: kindOf(l), source_layer: l['source-layer'] ?? null,
        zooms: ranges(zooms), filter: l.filter ? readable(l.filter) : '',
        zoom_styling: [...Object.entries(l.paint ?? {}), ...Object.entries(l.layout ?? {})].filter(([, v]) => usesZoom(v)).map(([k]) => k),
        features: infos.map(i => i.name),
      };
      Object.defineProperty(layer, 'raw', { value: l, enumerable: false });
      (layers[sn] ??= []).push(layer);
      if (!infos.length) { (untagged[sn] ??= []).push(l.id); continue; }
      for (const { name, code } of infos) {
        const f = features[name] ??= { name, codes: new Set(), styles: {} };
        if (code) f.codes.add(code);
        (f.styles[sn] ??= { layers: [] }).layers.push(layer);
      }
    }
  }
  for (const f of Object.values(features)) {
    f.codes = [...f.codes];
    for (const st of Object.values(f.styles)) {
      const z = k => ranges(st.layers.filter(l => k(l.kind)).flatMap(l => l.zooms.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))));
      st.drawn = z(k => k === 'drawn');
      st.icons = z(k => k.startsWith('icon'));
      st.labels = z(k => k.endsWith('label'));
    }
  }
  return { features, untagged, layers };
}

// For each version after the first, the feature names whose layers changed
// (added, removed, or different apart from metadata) from the version before.
export function changesByVersion(repo, styleNames) {
  const versions = styleVersions(repo);
  const out = {};
  const strip = l => { const { metadata, ...rest } = l; return JSON.stringify(rest); };
  const index = v => {
    const m = new Map();
    for (const [sn, s] of Object.entries(loadStyles(dirOf(repo, v), styleNames)))
      for (const l of s.layers) m.set(`${sn}/${l.id}`, { names: infoOf(l).map(i => i.name), body: strip(l) });
    return m;
  };
  let prev = null;
  for (const v of versions) {
    const cur = index(v);
    if (prev) {
      const changed = {};
      const mark = (names, what) => names.forEach(n => (changed[n] ??= new Set()).add(what));
      for (const [k, l] of cur) {
        const p = prev.get(k);
        if (!p) mark(l.names, 'layer added'); else if (p.body !== l.body) mark(l.names, 'layer changed');
      }
      for (const [k, l] of prev) if (!cur.has(k)) mark(l.names, 'layer removed');
      out[v] = Object.fromEntries(Object.entries(changed).map(([n, s]) => [n, [...s]]));
    }
    prev = cur;
  }
  return { versions, changes: out };
}
