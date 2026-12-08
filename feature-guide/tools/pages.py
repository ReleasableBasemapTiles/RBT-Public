"""Writes the generated pages from build/features.json.

tools/render.mjs reads features/*.md, joins each page to its layers in the RBT styles,
renders the map images into docs/maps/ and writes build/features.json. This script
turns that file into:

  docs/features/index.md   the table of contents (sortable, filterable)
  docs/features/<id>.md    one page per feature
  docs/changes.md          what changed in each version

Run `npm run render` and then `python tools/pages.py` before `zensical build`.
"""

from __future__ import annotations

import html
import shutil
import sys
import json
import re
from collections import defaultdict
from pathlib import Path


STYLE_NAMES = {"TOPO": "Topographic", "DARK": "Dark", "OVERLAY": "Overlay"}
KIND_NAMES = {"drawn": "Drawn", "icons": "Icon", "labels": "Label"}
MAX_Z = 22
# Map scale at zoom level z, as the RBT feature slides give it (1:443,744,128 at z0).
SCALE = {z: 443_744_128 // 2**z for z in range(MAX_Z + 1)}


# "(Not Intact)" and "(Closed)" pages sort straight after their intact counterpart:
# "Land Aerodrome (Not Intact)" after "Land Aerodrome / Runway", "Railway / Sidetrack
# (Not Intact)" after "Railway Sidetrack".
NOT_INTACT = re.compile(r"\s*\((not intact|closed)\)\s*$", re.I)


def _name_key(name: str) -> str:
    base = NOT_INTACT.sub("", name)
    key = re.sub(r"\s*/\s*", " ", base.lower())
    return key + ("\uffff" if base != name else "")


def _version_key(v: str) -> tuple[int, ...]:
    return tuple(int(p) for p in v.split("."))


def _esc(text: str) -> str:
    return html.escape(str(text)).replace("|", "&#124;")


def scale(z: int) -> str:
    return f"1:{SCALE[z]:,}"


def zoom_text(ranges: list[list[int]], with_scale: bool = True) -> str:
    """[[9, 22]] -> "ZL 9+ (1:866,687)"; [[3, 12]] -> "ZL 3–12 (1:55,468,016 – 1:108,335)"."""
    parts = []
    for a, b in ranges:
        if b >= MAX_Z:
            parts.append(f"ZL {a}+" + (f" <small>({scale(a)})</small>" if with_scale else ""))
        elif a == b:
            parts.append(f"ZL {a}" + (f" <small>({scale(a)})</small>" if with_scale else ""))
        else:
            parts.append(f"ZL {a}–{b}" + (f" <small>({scale(a)} – {scale(b)})</small>" if with_scale else ""))
    return "<br>".join(parts)


def _first(ranges: list[list[int]]) -> int | None:
    return ranges[0][0] if ranges else None


def _glance(f: dict, entries: list[dict], styles: list[str]) -> list[str]:
    """Zoom levels at which each style feature is drawn / has icons / has labels, per style."""
    head = "| Feature | FCODE | " + " | ".join(STYLE_NAMES.get(s, s) for s in styles) + " |"
    out = [head, "|---" * (len(styles) + 2) + "|"]
    for e in entries:
        # Entries chosen by layer or attribute alone have no feature name: use the page's.
        # "as": shown as another feature, e.g. road labels on bridges as Bridge.
        # "name": the row's own name, in place of the feature and its "where" attributes.
        title = _esc(e.get("name") or e.get("as") or e["feature"] or f["name"])
        codes = ", ".join(c for c in e["codes"] if c not in ("N/A", "No Code"))
        where = " · ".join(f"{k} = {' / '.join(map(str, v if isinstance(v, list) else [v]))}"
                           for k, v in (e.get("where") or {}).items()) if not e.get("name") else ""
        for kind in ("drawn", "icons", "labels"):
            cells = [e["styles"][s][kind] for s in styles]
            if not any(cells):
                continue
            label = (f"**{title}**" + (f" <small>{_esc(where)}</small>" if where else "")
                     + f" · {KIND_NAMES[kind].lower()}")
            vals = []
            for s in styles:
                # No layers in this style, or layers that draw none of this kind (e.g. no label).
                text = zoom_text(e["styles"][s][kind])
                vals.append(text or '<span class="rbt-missing">Not in this style</span>')
            out.append(f"| {label} | " + (f"`{codes}`" if codes else "") + " | " + " | ".join(vals) + " |")
    return out + [""]


def _vblock(version: str, newest: str, lines: list[str]) -> list[str]:
    """Content for one RBT version. The version menu in the header shows one version's
    blocks and hides the others; without JavaScript the newest version shows."""
    hidden = "" if version == newest else " hidden"
    return [f'<div class="rbt-v" data-version="{version}"{hidden} markdown>', ""] + lines + ["", "</div>", ""]


# Added to the Notes of every page drawn from the land-cover layers: how the tiles
# generalize land cover, which holds whatever filters each style applies.
LANDCOVER_SOURCES = {"landcover_polygon", "landcover_label"}
LANDCOVER_NOTE = (
    "**Land cover generalization:** Small areas are omitted or merged into adjacent areas at lower zoom levels. "
    "Areas and their labels are shown once they are large enough for the zoom level."
)


def _is_landcover(f: dict) -> bool:
    return any(layer["source_layer"] in LANDCOVER_SOURCES
               for e in f["resolved"]["entries"] for st in e["styles"].values() for layer in st["layers"])


def _absent(f: dict, version: str) -> str:
    if f["removed"] and _version_key(version) >= _version_key(f["removed"]):
        why = f"It was removed in RBT {f['removed']}."
    elif _version_key(version) < _version_key(f["since"]):
        why = f"It was added in RBT {f['since']}."
    else:
        why = "Its layers do not draw it in this version."
    return f'<p class="rbt-vnote rbt-absent">Not in RBT {version}. {why}</p>'


def _dps(f: dict) -> list[str]:
    groups: dict[tuple, list[str]] = defaultdict(list)
    for d in f["dps"]:
        key = (tuple(d["products"]), d.get("document", ""), d.get("feature", ""), tuple(d["geometry"]))
        if d.get("attributes"):
            groups[key].append(d["attributes"])
        else:
            groups.setdefault(key, [])
    out = ["| Product | DPS feature | Attributes | Geometry |", "|---|---|---|---|"]
    for (products, document, feature, geometry), attrs in groups.items():
        chips = " ".join(f'<span class="rbt-chip">{p}</span>' for p in products)
        if document:
            chips += f"<br><small>{_esc(document)}</small>"
        attr = "<br>".join(_esc(a.replace(" / ", " · ")) for a in attrs) or "—"
        out.append(f"| {chips} | {_esc(feature) or '—'} | {attr} | {_esc(', '.join(geometry)) or '—'} |")
    return out + [""]


def _layers(f: dict, styles: list[str]) -> list[str]:
    rows: dict[str, dict] = {}
    for s in styles:
        for e in f["resolved"]["entries"]:
            for layer in e["styles"][s]["layers"]:
                r = rows.setdefault(layer["id"], {"layer": layer, "zooms": {}})
                r["zooms"][s] = layer["zooms"]
    if not rows:
        return []
    abbrev = "".join(f'<abbr title="{STYLE_NAMES.get(s, s)}">{s[0]}</abbr> ' for s in styles)
    out = [
        '??? info "Style layers"',
        "",
        f"    The layers in the RBT styles that draw this feature, with the zoom levels each draws at ({abbrev.strip()}).",
        "    A filter written `from ZL n` only matches from that zoom level.",
        "",
        "    | Layer | Kind | Data | Zoom levels | Filter |",
        "    |---|---|---|---|---|",
    ]
    for r in rows.values():
        layer = r["layer"]
        zs = sorted({json.dumps(z) for z in r["zooms"].values()})
        if len(zs) == 1 and len(r["zooms"]) == len(styles):
            zcell = zoom_text(r["zooms"][styles[0]], with_scale=False) or "—"
        else:
            zcell = "<br>".join(f"{s[0]}: {zoom_text(r['zooms'][s], False) or '—'}" for s in styles if s in r["zooms"])
            missing = [s for s in styles if s not in r["zooms"]]
            if missing:
                zcell += "<br>" + ", ".join(f"not in {s[0]}" for s in missing)
        zstyled = f"<br><small>changes with zoom: {', '.join(layer['zoom_styling'])}</small>" if layer["zoom_styling"] else ""
        out.append(
            f"    | `{layer['id']}` | {layer['kind']} | {_esc(layer['source_layer'] or '')} | {zcell} "
            f"| <small>{_esc(layer['filter'])}</small>{zstyled} |"
        )
    return out + [""]


def _feature_page(f: dict, data: dict) -> str:
    ts = data["tileserver"].rstrip("/")
    styles = data["styles"]
    all_versions = data["versions"]  # newest first
    newest = all_versions[0]
    mine = {v["version"]: v for v in f["versions"]}
    out = [f"# {_esc(f['name'])}", ""]

    badges = [f'<span class="rbt-badge">Since v{f["since"]}</span>']
    badges += [f'<span class="rbt-badge rbt-revised">Revised v{v}</span>' for v in sorted(f["revised"], key=_version_key)]
    if f["removed"]:
        badges.append(f'<span class="rbt-badge rbt-removed">Removed v{f["removed"]}</span>')
    out += ['<p class="rbt-badges">' + " ".join(badges) + "</p>", ""]

    if f["resolved"]["entries"]:
        out += ["## Visibility Range", ""]
        for v in all_versions:
            if v in mine:
                out += _vblock(v, newest, _glance(f, mine[v]["entries"], styles))
            else:
                out += _vblock(v, newest, [_absent(f, v)])
    else:
        out += ['!!! warning "Not tagged in the styles"',
                "    No layer in the RBT styles is tagged with this feature yet, so its zoom levels cannot be shown.", ""]
    if f["dps"]:
        out += ["## DPS Alignment", ""] + _dps(f)
    landcover = _is_landcover(f)
    if f["notes"] or landcover:
        out += ["## Notes", ""]
        if f["notes"]:
            out += [f["notes"], ""]
        if landcover:
            out += [LANDCOVER_NOTE, ""]
    if f["changes"]:
        out += ["## Changes", ""] + [f"- **v{c['version']}**: {c['note']}" for c in f["changes"]] + [""]

    images = defaultdict(dict)
    for im in f["images"]:
        images[(im["version"], im["view"])][im["style"]] = im
    out += ["## Examples", ""]
    for i, view in enumerate(f["views"]):
        out += [f"### {_esc(view['caption'])}", ""]
        for v in all_versions:
            if v not in mine:
                out += _vblock(v, newest, [_absent(f, v)])
                continue
            tabs = []
            # Only the styles that draw the feature: a style without its layers has no image.
            for style in [s for s in view["styles"] if s in images[(v, i)]]:
                im = images[(v, i)][style]
                name = STYLE_NAMES.get(style, style)
                url = f"{ts}/styles/RBT-{style}/?vector#{im['hash']}"
                alt = f"{f['name']}, {view['caption']}, {name} style, RBT {v}"
                note = '<span class="rbt-missing">Not shown in this style</span> · ' if im["drawn"] == 0 else ""
                # The viewer serves the latest styles, which may be ahead of the newest version here.
                tabs += [
                    f'=== "{name}"',
                    "",
                    f"    ![{_esc(alt)}](../maps/{f['id']}/{im['file']}){{ .rbt-map loading=lazy width=960 height=600 }}",
                    "",
                    f'    <p class="rbt-caption">{note}<a href="{url}" target="_blank" rel="noopener">Open in viewer</a> (latest styles)'
                    f' <code>{im["hash"]}</code></p>',
                    "",
                ]
            out += _vblock(v, newest, tabs)
    out += _layers(f, styles)
    out += ['<p class="rbt-back" markdown>[← All features](index.md)</p>', ""]
    return "\n".join(out)


def _index_page(features: list[dict], data: dict) -> str:
    styles = data["styles"]
    all_versions = data["versions"]
    out = [
        "# Features",
        "",
        "Select a column heading to sort the table, or type in the box to filter it. Zoom levels are the first "
        "at which a feature appears in any style of the RBT version chosen at the top of the page.",
        "",
        '<input class="rbt-filter md-input" type="search" placeholder="Filter by name, FCODE, DPS product or version…" aria-label="Filter features">',
        "",
        '<table class="rbt-toc">',
        "<thead><tr><th data-nosort></th><th>Feature</th><th>FCODE</th><th>Drawn from</th><th>Labels from</th>"
        "<th>Since</th><th>DPS</th></tr></thead>",
        "<tbody>",
    ]
    for rank, f in enumerate(features):
        thumb = f"../maps/{f['id']}/thumb.webp"
        codes = sorted({c for e in f["resolved"]["entries"] for c in e["codes"] if c not in ("N/A", "No Code")})
        def first(entries: list[dict], kinds: tuple[str, ...]) -> int | None:
            zs = [_first(e["styles"][s][k]) for e in entries for s in styles for k in kinds]
            zs = [z for z in zs if z is not None]
            return min(zs) if zs else None
        def cell(kinds: tuple[str, ...]) -> str:
            # One value per version: the version menu shows the chosen one and sorts by it.
            sorts, spans = {}, []
            for v in f["versions"]:
                z = first(v["entries"], kinds)
                sorts[v["version"]] = f"{z:02d}" if z is not None else "99"
                text = f"ZL {z}<br><small>{scale(z)}</small>" if z is not None else "—"
                spans.append(f'<span class="rbt-v" data-version="{v["version"]}">{text}</span>')
            return (f"<td data-sort=\"{sorts[f['versions'][0]['version']]}\" data-sorts='{json.dumps(sorts)}'>"
                    + "".join(spans) + "</td>")
        products = [p for p in ["GNC", "JNC", "ONC", "TPC", "JOG", "TM"] if any(p in d["products"] for d in f["dps"])]
        cls = ' class="rbt-removed-row"' if f["removed"] else ""
        present = " ".join(v["version"] for v in f["versions"])
        out.append(
            f'<tr{cls} data-versions="{present}"><td><a href="{f["id"]}/"><img class="thumb" src="{thumb}" alt="" width="96" height="60" loading="lazy"></a></td>'
            f'<td data-sort="{rank:04d}"><a href="{f["id"]}/">{_esc(f["name"])}</a></td><td>{_esc(", ".join(codes))}</td>'
            f"{cell(('drawn', 'icons'))}{cell(('labels',))}<td>{_esc(f['since'])}</td><td>{_esc(' '.join(products))}</td></tr>"
        )
    out += ["</tbody>", "</table>", ""]
    return "\n".join(out)


def _changes_page(features: list[dict], data: dict) -> str:
    by_version: dict[str, dict[str, list[str]]] = defaultdict(lambda: defaultdict(list))
    for f in features:
        link = f"[{f['name']}](features/{f['id']}.md)"
        by_version[f["since"]]["Added"].append(link)
        for v in f["revised"]:
            by_version[v]["Revised"].append(link)
        for c in f["changes"]:
            by_version[c["version"]]["Notes"].append(f"{link}: {c['note']}")
        if f["removed"]:
            by_version[f["removed"]]["Removed"].append(link)
    out = ["# Changes by version", ""]
    for v in sorted(by_version, key=_version_key, reverse=True):
        out += [f"## v{v}", ""]
        for kind in ("Added", "Revised", "Notes", "Removed"):
            items = by_version[v].get(kind)
            if items:
                out += [f"**{kind}**", ""] + [f"- {i}" for i in sorted(dict.fromkeys(items))] + [""]
    return "\n".join(out)


NAV_MARK = "# The nav below is written by tools/pages.py"


def _write_nav(config: Path, features: list[dict]) -> None:
    """Replaces everything after NAV_MARK in mkdocs.yml with the site's navigation."""
    text = config.read_text(encoding="utf-8")
    head = text.split(NAV_MARK)[0].rstrip("\n")
    lines = [head, "", NAV_MARK + " from the feature files: do not edit it.", "nav:",
             "  - Home: index.md", "  - Features:", "      - features/index.md"]
    lines += [f"      - {json.dumps(f['name'])}: features/{f['id']}.md" for f in features]
    lines += ["  - Changes by version: changes.md", ""]
    config.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    docs = Path(__file__).resolve().parent.parent / "docs"
    path = docs.parent / "build" / "features.json"
    if not path.exists():
        sys.exit(f"{path} is missing: run `npm run render` first")
    data = json.loads(path.read_text(encoding="utf-8"))
    features = sorted(data["features"], key=lambda f: _name_key(f["name"]))
    out = docs / "features"
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir()
    (out / "index.md").write_text(_index_page(features, data), encoding="utf-8")
    for f in features:
        (out / f"{f['id']}.md").write_text(_feature_page(f, data), encoding="utf-8")
    (docs / "changes.md").write_text(_changes_page(features, data), encoding="utf-8")
    # The RBT versions for the version menu in the header (docs/assets/guide.js).
    (docs / "assets" / "versions.js").write_text(
        f"window.RBT_VERSIONS = {json.dumps(data['versions'])};\n", encoding="utf-8", newline="\n")
    _write_nav(docs.parent / "mkdocs.yml", features)
    print(f"wrote {len(features)} feature pages, the index and changes.md")


if __name__ == "__main__":
    main()
