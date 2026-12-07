# RBT Feature Guide

How RBT portrays each map feature in the TOPO, DARK and OVERLAY styles, published to
GitHub Pages at <https://releasablebasemaptiles.github.io/RBT-Public/feature-guide/>.

Each feature is one file, `features/<feature-name>.md`. The pages, the index and the
example images are all built from those files; nothing else needs editing.

## Changing the guide

1. Edit a file in `features/`, or copy `features/_template.md` to add a feature. The GitHub
   web editor is fine.
2. Open a pull request. The **Feature guide** workflow checks the files, renders the images
   for the views that changed, and attaches the built site as the `feature-guide-site`
   artifact: download it and open `index.html` to preview.
3. Merge. The site's **dev** version updates with the change.

To publish a release, after its styles are in `RBT_<x>_<y>_<z>/style/`:

```bash
gh workflow run feature-guide.yml -R ReleasableBasemapTiles/RBT-Public -f version=2.1.0
```

This re-renders every image with that release's styles, publishes it as `2.1.0`, points
`latest` at it, and tags `feature-guide-v2.1.0`. Published versions never change.

## Feature file fields

| Field | |
|---|---|
| `name` | Page title. Required. |
| `since` | RBT version the feature first appeared in. Required. |
| `style` | Required. The style layers the page covers: feature names from the layers' `feature:info` metadata, optionally narrowed with layer-id patterns (`*` wildcard, `!` excludes), a `source_layer` and `where` attribute values: `{ feature: "Road", layers: ["*notIntact*"] }`, `{ source_layer: landcover_polygon, where: { subclass: shingle } }`. `[]` if the styles do not tag it yet. |
| `dps` | `{ products, feature, attributes, geometry }` list: the DPS portrayal it follows. Products are GNC, JNC, ONC, TPC, JOG, TM; geometry is point, curve or surface. |
| `revised` | Versions that changed how it looks enough for readers to care, e.g. `["2.1.0"]`. Set by hand: the build lists style changes it finds as notices, most of them minor. |
| `removed` | Version it was taken out. Keep the file; the page is marked removed. |
| `changes` | `{ version, note }` list, shown on the page and on "Changes by version". |
| `views` | Example locations. Required. Each has `caption` and `at`, and optionally `overrides` (another spot for one style) and `styles`. |

`at` is a viewer URL from <https://tileserver.releasablebasemaptiles.io>, or the part after
`#`: `zoom/lat/lon[/bearing[/pitch]]`. Every view is drawn in each style in `guide.yml`.
The text under the front matter is Markdown notes.

## What comes from the styles

The FCODE, the zoom levels (and scales) at which each style draws, labels and shows icons
for the feature, and the "Style layers" table are all read from
`RBT_<x>_<y>_<z>/style/` at build time. The build warns about style features no page covers,
fails on a `style` entry that matches no layers, and notes pages whose layers changed in a
version not listed under `revised`.

## Versions

The **RBT version** menu in the site's header shows every page as one release of the
styles draws it. It lists each style version in this repository from `first_version` (in
`guide.yml`) up to the version being built, newest first, and the choice is kept from page
to page. Each page holds every version's Visibility Range table and examples; the menu
shows one. A version says whether the feature's layers changed from the version before
it, worked out from the styles. A feature is in a version from its `since` until its
`removed`, and only where that version's styles draw it.

Older versions are drawn over today's tiles, so `first_version` cannot be earlier than the
current tile schema (2.0.0).

## Images

`tools/render.mjs` draws each view with MapLibre GL JS in headless Chromium, once per
version, using the style and sprites from that version's `RBT_<x>_<y>_<z>/style/` and tiles and fonts from the public tileserver. Size, crop and compression
are set in `guide.yml`. Images are built in CI and are not committed.

While drawing, it checks which of the page's layers drew anything: a style that draws none
of them is marked "Not shown in this style", and a view whose feature is off-centre (or
outside the image) is reported. `npm run render -- --snap` moves those views onto the nearest
place the feature is drawn and rewrites their `at`; run `npm run render` again to draw them.

## Working locally

Needs Node 24 and Python 3.10+.

```bash
cd feature-guide
npm install
npx playwright install chromium
npm run render                 # all changed images; --only bridge,dam for some
pip install -r requirements.txt
python tools/pages.py          # writes the feature pages, index, changes page and nav
zensical serve
```

`npm run check` validates the feature files without rendering.

The site is built with [Zensical](https://zensical.org), which reads `mkdocs.yml`. The `nav:`
at the end of `mkdocs.yml` is written by `tools/pages.py`; CI rewrites it on every build, so
it does not need updating by hand when a feature is added. Versions are published with the
Zensical team's fork of mike, pinned in `requirements.txt`.
