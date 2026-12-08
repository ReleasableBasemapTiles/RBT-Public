// Renders the feature guide's map images and checks what they show.
//
//   node tools/render.mjs                    render what changed into docs/maps/
//   node tools/render.mjs --only bridge,dam  render only these pages
//   node tools/render.mjs --version 2.1.0    use RBT_2_1_0/style (default: guide.yml)
//   node tools/render.mjs --force            re-render everything
//   node tools/render.mjs --check            check features/*.md against the styles, no browser
//   node tools/render.mjs --snap             also move each view whose feature is off-centre
//                                            onto the nearest place it is drawn (edits features/*.md)
//
// Each view is drawn with MapLibre GL JS in headless Chromium, once for each style version
// the page shows, using the style.json and sprites from RBT_<x>_<y>_<z>/style/ and the
// public tileserver's tiles and glyphs.
// While drawing, it asks the map which of the page's layers drew anything, and where:
// a style that draws none of them is marked "not shown"; a view whose nearest drawn
// feature is far from the centre is reported (and moved, with --snap).
// build/manifest.json records a hash of everything that shapes each image, so an
// unchanged view is not drawn again when docs/maps/ is restored from a cache.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import YAML from 'yaml';
import { loadFeatures, resolveStyle, viewImages } from './features.mjs';
import { analyse, changesByVersion, setDataFrom, setDataZooms, styleVersions } from './style.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const REPO = path.dirname(ROOT);
const require = createRequire(import.meta.url);

const args = process.argv.slice(2);
const flag = n => args.includes(n);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const fail = msgs => { console.error(msgs.map(e => '::error::' + e).join('\n')); process.exit(1); };

const guide = YAML.parse(fs.readFileSync(path.join(ROOT, 'guide.yml'), 'utf8'));
const version = opt('--version') ?? guide.styles_version;
const STYLE_DIR = path.join(REPO, `RBT_${version.replaceAll('.', '_')}`, 'style');
if (!fs.existsSync(STYLE_DIR)) fail([`${path.relative(REPO, STYLE_DIR)} does not exist`]);

// Pages show the feature in every style version in the repository up to this one (from
// guide.yml's first_version on), newest first. Older versions are drawn over today's tiles.
const vkey = v => v.split('.').map(Number);
const cmpV = (a, b) => { const x = vkey(a), y = vkey(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
const versions = styleVersions(REPO)
  .filter(v => cmpV(v, version) <= 0 && (!guide.first_version || cmpV(v, guide.first_version) >= 0))
  .sort((a, b) => cmpV(b, a));
// The zoom levels the tiles carry each source layer at, so a layer is not counted as
// drawing where there is no data (e.g. a layer with no minzoom over data from ZL 3).
// Older versions are drawn over today's tiles, so one set serves every version.
{
  const tileserver = guide.tileserver.replace(/\/$/, '');
  const ids = new Set();
  for (const sn of guide.styles) {
    const s = JSON.parse(fs.readFileSync(path.join(STYLE_DIR, `RBT-${sn}`, 'style.json'), 'utf8'));
    for (const [id, src] of Object.entries(s.sources)) if (src.type === 'vector' && /^mbtiles:/.test(src.url ?? '')) ids.add(id);
  }
  const dataZooms = {};
  for (const id of ids) {
    try {
      const res = await fetch(`${tileserver}/data/${id}.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const tj = await res.json();
      dataZooms[id] = Object.fromEntries((tj.vector_layers ?? []).map(l => [l.id, [l.minzoom ?? tj.minzoom ?? 0, (l.maxzoom ?? tj.maxzoom) < tj.maxzoom ? l.maxzoom : null]]));
    } catch (e) {
      console.warn(`::warning::could not read the zoom levels of source "${id}" from the tileserver (${e.message}): zoom ranges follow the styles alone`);
    }
  }
  setDataZooms(dataZooms);
  setDataFrom(guide.data_from);
}
const analyses = Object.fromEntries(versions.map(v => [v, analyse(REPO, v, guide.styles)]));
const analysis = analyses[version];

const { features, errors } = loadFeatures(path.join(ROOT, 'features'), guide);
// A layer as it draws, without its metadata: two versions draw a feature the same way when
// its layers are the same in every style.
const drawing = (v, sn, id) => { const l = analyses[v].layers[sn].find(x => x.id === id); const { metadata, ...rest } = l.raw; return rest; };
const signature = (v, r) => JSON.stringify(guide.styles.map(sn => r.styles[sn].map(id => drawing(v, sn, id))));
for (const f of features) {
  const r = resolveStyle(f, analysis, guide.styles);
  f.resolved = r.resolved;
  errors.push(...r.errors.map(e => `features/${f.id}.md: ${e}`));
  if (r.errors.length) continue;
  // The versions the feature is in: from "since", before "removed", and drawn by some layer.
  f.byVersion = {};
  for (const v of versions) {
    if (cmpV(v, f.since) < 0 || (f.removed && cmpV(v, f.removed) >= 0 && v !== version)) continue;
    const rv = v === version ? f.resolved : resolveStyle(f, analyses[v], guide.styles, { older: true }).resolved;
    if (v !== version && !guide.styles.some(sn => rv.styles[sn].length)) continue;
    f.byVersion[v] = rv;
  }
  f.versions = Object.keys(f.byVersion);
}
if (errors.length) fail(errors);

// Style features no page covers: a new feature needs a page (or a removed one its "removed").
// A page covers a feature it names (as "feature" or "as"), or that is the only one a picked layer is tagged with.
const covered = new Set(features.flatMap(f => f.resolved.entries.flatMap(e => [e.feature, e.as,
  ...Object.values(e.styles).flatMap(s => s.layers.filter(l => l.features.length === 1).map(l => l.features[0]))])));
const ignored = new Set(guide.ignore_features ?? []);
const uncovered = Object.keys(analysis.features).filter(n => !covered.has(n) && !ignored.has(n));
for (const n of uncovered) console.warn(`::warning::no page covers style feature "${n}" (${analysis.features[n].codes.join(', ')})`);
for (const f of features.filter(f => !f.style.length)) console.warn(`::warning::features/${f.id}.md: not linked to any style layers`);
console.log(`${features.length} pages, ${features.reduce((n, f) => n + f.views.length, 0)} views, styles ${version}`);
if (flag('--check')) process.exit(0);

const only = opt('--only')?.split(',');
const OUT = path.join(ROOT, 'docs', 'maps');
const DATA = path.join(ROOT, 'build'); // manifest.json and features.json: build inputs, not published
fs.mkdirSync(DATA, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });
const img = guide.image;
const ts = guide.tileserver.replace(/\/$/, '');
const mlPath = require.resolve('maplibre-gl/dist/maplibre-gl.js');
const mlVersion = require('maplibre-gl/package.json').version;

// Style JSON per version and style ("2.1.0/TOPO"), pointed at the public tiles and glyphs
// and at that version's sprites.
const styleDir = v => path.join(REPO, `RBT_${v.replaceAll('.', '_')}`, 'style');
const styles = {}, styleHash = {};
for (const v of versions) {
  for (const name of guide.styles) {
    const dir = path.join(styleDir(v), `RBT-${name}`);
    const s = JSON.parse(fs.readFileSync(path.join(dir, 'style.json'), 'utf8'));
    for (const [id, src] of Object.entries(s.sources)) if (/^mbtiles:/.test(src.url ?? '')) src.url = `${ts}/data/${id}.json`;
    s.glyphs = `${ts}/fonts/{fontstack}/{range}.pbf`;
    s.sprite = `https://sprites.invalid/${v}/RBT-${name}/sprite`;
    styles[`${v}/${name}`] = s;
    const h = crypto.createHash('sha1');
    for (const f of fs.readdirSync(dir).sort()) h.update(f).update(fs.readFileSync(path.join(dir, f)));
    styleHash[`${v}/${name}`] = h.digest('hex');
  }
}

const manifestFile = path.join(DATA, 'manifest.json');
let manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};
if (Object.values(manifest).some(v => typeof v === 'string')) manifest = {}; // older format
const jobs = [];
for (const f of features) {
  for (const im of viewImages(f)) {
    const key = `${f.id}/${im.file}`;
    const layers = f.byVersion[im.version].checks[im.style];
    const sk = `${im.version}/${im.style}`;
    const hash = crypto.createHash('sha1').update(JSON.stringify({ cam: im.camera, style: styleHash[sk], img, mlVersion, thumb: im.thumb, layers })).digest('hex');
    const file = path.join(OUT, f.id, im.file);
    if ((only && !only.includes(f.id)) || (!flag('--force') && manifest[key]?.hash === hash && fs.existsSync(file))) continue;
    jobs.push({ ...im, key, sk, hash, file, id: f.id, layers });
  }
}
// Remove images of pages and views that no longer exist, so they are not published.
const wanted = new Set(features.flatMap(f => [...viewImages(f).map(im => `${f.id}/${im.file}`), `${f.id}/thumb.webp`]));
let pruned = 0;
const prune = rel => {
  for (const d of fs.readdirSync(path.join(OUT, rel), { withFileTypes: true })) {
    const r = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) {
      prune(r);
      if (!fs.readdirSync(path.join(OUT, r)).length) fs.rmdirSync(path.join(OUT, r));
    } else if (!wanted.has(r)) { fs.rmSync(path.join(OUT, r)); pruned++; }
  }
};
prune('');
for (const key of Object.keys(manifest)) if (!wanted.has(key)) delete manifest[key];
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 1));
if (pruned) console.log(`removed ${pruned} images of views that no longer exist`);
console.log(`rendering ${jobs.length} images with maplibre-gl ${mlVersion}`);

if (jobs.length) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: img.css_width, height: img.css_height }, deviceScaleFactor: img.scale });
  await ctx.route('https://sprites.invalid/**', route => {
    const [v, ...rest] = new URL(route.request().url()).pathname.slice(1).split('/');
    const file = path.join(styleDir(v), ...rest);
    if (!fs.existsSync(file)) return route.fulfill({ status: 404 });
    route.fulfill({ body: fs.readFileSync(file), contentType: file.endsWith('.png') ? 'image/png' : 'application/json' });
  });
  const failures = [];
  let done = 0;
  const worker = async queue => {
    const page = await ctx.newPage();
    await page.setContent(`<!doctype html><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}</style>`);
    await page.addScriptTag({ path: mlPath });
    await page.evaluate(() => {
      window.maps = {};
      const idle = map => new Promise(res => {
        const check = () => (map.loaded() && map.areTilesLoaded() ? res() : map.once('idle', check));
        map.once('idle', check); map.triggerRepaint();
      });
      // Nearest point (in screen pixels) of a rendered feature's geometry to p.
      const nearest = (map, geom, p) => {
        const P = c => { const q = map.project(c); return [q.x, q.y]; };
        const seg = (a, b) => {
          const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
          const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
          return [a[0] + t * dx, a[1] + t * dy];
        };
        const inside = ring => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
        const best = { d: Infinity, at: null };
        const take = q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < best.d) { best.d = d; best.at = q; } };
        const line = cs => { const s = cs.map(P); if (s.length === 1) take(s[0]); for (let i = 1; i < s.length; i++) take(seg(s[i - 1], s[i])); return s; };
        const poly = rings => { const rs = rings.map(line); if (inside(rs[0]) && !rs.slice(1).some(inside)) take(p); };
        const g = geom;
        if (g.type === 'Point') take(P(g.coordinates));
        else if (g.type === 'MultiPoint') g.coordinates.forEach(c => take(P(c)));
        else if (g.type === 'LineString') line(g.coordinates);
        else if (g.type === 'MultiLineString') g.coordinates.forEach(line);
        else if (g.type === 'Polygon') poly(g.coordinates);
        else if (g.type === 'MultiPolygon') g.coordinates.forEach(poly);
        return best;
      };
      // Rendered features of the page's layers that also have its "where" attributes.
      const drawnBy = (map, checks) => checks.flatMap(ch => {
        const ids = ch.ids.filter(id => map.getLayer(id));
        if (!ids.length) return [];
        const ok = f => !ch.where || Object.entries(ch.where).every(([k, v]) => [].concat(v).includes(f.properties[k]));
        return map.queryRenderedFeatures({ layers: ids }).filter(ok);
      });
      window.shot = async (styleName, style, cam, out, checks) => {
        let map = window.maps[styleName];
        if (!map) {
          const el = document.createElement('div'); el.style.cssText = 'position:absolute;inset:0';
          document.body.appendChild(el);
          map = window.maps[styleName] = new maplibregl.Map({
            container: el, style, attributionControl: false, interactive: false, fadeDuration: 0,
            canvasContextAttributes: { preserveDrawingBuffer: true, antialias: true },
            center: [cam.lon, cam.lat], zoom: cam.zoom, bearing: cam.bearing, pitch: cam.pitch,
          });
          map.errors = [];
          map.on('error', e => map.errors.push(String(e.error?.message ?? e.error ?? e)));
        }
        for (const [n, m] of Object.entries(window.maps)) m.getContainer().style.display = n === styleName ? '' : 'none';
        map.errors.length = 0;
        map.jumpTo({ center: [cam.lon, cam.lat], zoom: cam.zoom, bearing: cam.bearing, pitch: cam.pitch });
        await Promise.race([idle(map), new Promise((_, rej) => setTimeout(() => rej(new Error('timed out waiting for tiles')), 90000))]);
        // What the page's layers drew, and the drawn point nearest the centre.
        const w = map.getContainer().clientWidth, h = map.getContainer().clientHeight, c = [w / 2, h / 2];
        const ids = checks.flatMap(ch => ch.ids).filter(id => map.getLayer(id));
        const feats = drawnBy(map, checks);
        let best = { d: Infinity, at: null };
        for (const f of feats) { const b = nearest(map, f.geometry, c); if (b.d < best.d) best = b; }
        const check = { count: ids.length ? feats.length : null };
        const record = (b, k) => {
          const ll = map.unproject(b.at);
          Object.assign(check, { off: [Math.round((b.at[0] - c[0]) * k), Math.round((b.at[1] - c[1]) * k)], lon: +ll.lng.toFixed(6), lat: +ll.lat.toFixed(6) });
        };
        if (best.at) record(best, 1);
        const src = map.getCanvas();
        const encode = (ew, eh, q) => {
          const cv = document.createElement('canvas'); cv.width = ew; cv.height = eh;
          const g = cv.getContext('2d');
          g.fillStyle = out.background; g.fillRect(0, 0, ew, eh);
          g.imageSmoothingQuality = 'high';
          g.drawImage(src, 0, 0, ew, eh);
          return cv.toDataURL('image/webp', q).split(',')[1];
        };
        const image = encode(out.width, out.height, out.quality), thumb = out.thumb ? encode(out.thumb_width, out.thumb_height, out.thumb_quality) : null;
        // Nothing drawn in the frame: look in a wider area (up to four zoom levels
        // out) for the nearest place it is drawn, so the view can be moved there.
        for (const dz of ids.length && !feats.length ? [1, 2, 3, 4] : []) {
          map.jumpTo({ center: [cam.lon, cam.lat], zoom: Math.max(0, cam.zoom - dz), bearing: cam.bearing, pitch: cam.pitch });
          await Promise.race([idle(map), new Promise(res => setTimeout(res, 60000))]);
          let far = { d: Infinity, at: null };
          for (const f of drawnBy(map, checks)) { const b = nearest(map, f.geometry, c); if (b.d < far.d) far = b; }
          if (far.at) { record(far, 2 ** dz); check.outside = true; break; }
        }
        return { image, thumb, check, errors: [...new Set(map.errors)] };
      };
    });
    while (queue.length) {
      const j = queue.shift();
      const out = { ...img, thumb: j.thumb, background: j.style === 'OVERLAY' ? img.overlay_background : '#ffffff' };
      try {
        const r = await page.evaluate(([s, st, cam, o, ids]) => window.shot(s, st, cam, o, ids), [j.sk, styles[j.sk], j.camera, out, j.layers]);
        fs.mkdirSync(path.dirname(j.file), { recursive: true });
        fs.writeFileSync(j.file, Buffer.from(r.image, 'base64'));
        if (r.thumb) fs.writeFileSync(path.join(OUT, j.id, 'thumb.webp'), Buffer.from(r.thumb, 'base64'));
        if (r.errors.length) console.warn(`::warning::${j.key}: ${r.errors.slice(0, 3).join(' | ')}`);
        manifest[j.key] = { hash: j.hash, ...r.check };
      } catch (e) {
        failures.push(`${j.key}: ${e.message.split('\n')[0]}`);
      }
      if (++done % 50 === 0) console.log(`${done}/${jobs.length}`);
    }
    await page.close();
  };
  const queue = [...jobs];
  await Promise.all(Array.from({ length: Number(opt('--workers') ?? 4) }, () => worker(queue)));
  await browser.close();
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 1));
  const bytes = jobs.reduce((n, j) => n + (fs.existsSync(j.file) ? fs.statSync(j.file).size : 0), 0);
  console.log(`rendered ${jobs.length - failures.length}/${jobs.length}, ${(bytes / 1e6).toFixed(1)} MB (avg ${(bytes / Math.max(1, jobs.length - failures.length) / 1e3).toFixed(0)} KB)`);
  if (failures.length) fail(failures);
}

// Off-centre views: the nearest drawn feature is more than `off_centre` of the
// smaller side from the middle, judged on the view's first style.
const limit = (guide.off_centre ?? 0.2) * Math.min(img.css_width, img.css_height);
const offCentre = [], snapped = [];
for (const f of features) {
  f.views.forEach((v, i) => {
    const c = manifest[`${f.id}/${version}/${i + 1}-${v.styles[0]}.webp`];
    if (!c?.off || Math.hypot(...c.off) <= limit) return;
    offCentre.push(`${f.id} view ${i + 1}: nearest drawn feature is ${c.off.join(', ')} px from the centre${c.outside ? ' (outside the image)' : ''}`);
    if (flag('--snap') && !Object.keys(v.cameras).some(s => v.cameras[s] !== v.cameras[v.styles[0]])) {
      const cam = v.cameras[v.styles[0]];
      const at = [cam.zoom, c.lat, c.lon, ...(cam.bearing || cam.pitch ? [cam.bearing] : []), ...(cam.pitch ? [cam.pitch] : [])].join('/');
      const file = path.join(ROOT, 'features', `${f.id}.md`);
      const text = fs.readFileSync(file, 'utf8');
      const from = `at: ${JSON.stringify(v.at)}`;
      if (text.split(from).length === 2) { fs.writeFileSync(file, text.replace(from, `at: "${at}"`)); snapped.push(`${f.id} view ${i + 1}`); }
    }
  });
}
for (const o of offCentre) console.warn(`::warning::${o}`);
if (snapped.length) console.log(`moved ${snapped.length} views onto their feature; run again to draw them:\n  ${snapped.join('\n  ')}`);

// The MkDocs hook builds the pages from this, so the front matter is parsed in one place.
const history = changesByVersion(REPO, guide.styles);
// A hint for maintainers, not shown on the site: pages whose style layers changed in a
// version they do not list under "revised". Many changes are minor (syntax, tidying), so
// whether one matters to readers is a judgement: add the version to "revised" if it does.
for (const f of features) {
  const names = new Set(f.resolved.entries.map(e => e.feature).filter(Boolean));
  for (const [v, ch] of Object.entries(history.changes)) {
    const what = [...names].filter(n => ch[n]);
    if (what.length && !f.revised.includes(v)) console.log(`::notice::features/${f.id}.md: style layers for ${what.join(', ')} changed in ${v} (not listed under revised)`);
  }
}
fs.writeFileSync(path.join(DATA, 'features.json'), JSON.stringify({
  styles_version: version, versions, tileserver: guide.tileserver, styles: guide.styles,
  style_versions: history.versions, uncovered, untagged: analysis.untagged,
  features: features.map(f => {
    const names = f.resolved.entries.map(e => e.feature).filter(Boolean);
    const styleChanges = Object.entries(history.changes).filter(([, ch]) => names.some(n => ch[n])).map(([v]) => v);
    const { byVersion, ...rest } = f;
    // Each version the feature is in, newest first, with whether its layers draw it the
    // same way as in the version before it.
    const vs = f.versions.map((v, i) => {
      const prev = f.versions[i + 1];
      return {
        version: v, entries: byVersion[v].entries, previous: prev ?? null,
        same_as_previous: prev ? signature(v, byVersion[v]) === signature(prev, byVersion[prev]) : null,
      };
    });
    return {
      ...rest, style_changes: styleChanges, versions: vs,
      images: viewImages(f).map(i => {
        const c = manifest[`${f.id}/${i.file}`] ?? {};
        return { version: i.version, view: i.view, style: i.style, file: i.file, hash: i.camera.hash, drawn: c.count ?? null };
      }),
    };
  }),
}, null, 1));
