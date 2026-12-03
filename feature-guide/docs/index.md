---
hide:
  - navigation
---

# RBT Feature Guide

This guide describes how Releasable Basemap Tiles (RBT) portrays map features in its Topographic,
Dark and Overlay styles, and the NGA Data Product Specification (DPS) on which each portrayal is based.

[Browse all features](features/index.md){ .md-button .md-button--primary }
[Changes by version](changes.md){ .md-button }

## Feature pages

Each feature page contains:

- **Visibility Range**: the zoom levels and map scales at which each style displays the feature, its icon
  and its label.
- **DPS Alignment**: the DPS products, feature, attributes and geometry the portrayal follows.
- **Notes**: where RBT differs from the DPS, and other details.
- **Examples**: the same location in each style. Select an image to enlarge it.

The Overlay style is designed to be displayed over imagery. In this guide it is shown on a white
background.

## Zoom levels and map scales

Scales are given at the equator.

| Zoom level | Scale | Zoom level | Scale |
|---|---|---|---|
| ZL 0 | 1:443,744,128 | ZL 12 | 1:108,335 |
| ZL 1 | 1:221,872,064 | ZL 13 | 1:54,167 |
| ZL 2 | 1:110,936,032 | ZL 14 | 1:27,083 |
| ZL 3 | 1:55,468,016 | ZL 15 | 1:13,541 |
| ZL 4 | 1:27,734,008 | ZL 16 | 1:6,770 |
| ZL 5 | 1:13,867,004 | ZL 17 | 1:3,385 |
| ZL 6 | 1:6,933,502 | ZL 18 | 1:1,692 |
| ZL 7 | 1:3,466,751 | ZL 19 | 1:846 |
| ZL 8 | 1:1,733,375 | ZL 20 | 1:423 |
| ZL 9 | 1:866,687 | ZL 21 | 1:211 |
| ZL 10 | 1:433,343 | ZL 22 | 1:105 |
| ZL 11 | 1:216,671 |  | |

## Related resources

- RBT Cloud: <https://tileserver.releasablebasemaptiles.io>
- WMTS: <https://mapproxy.releasablebasemaptiles.io/wmts/1.0.0/WMTSCapabilities.xml>
- Local installation: [rbt-local](https://github.com/ReleasableBasemapTiles/rbt-local)
- Styles: [RBT-Public](https://github.com/ReleasableBasemapTiles/RBT-Public)
- Training video: [RBT basic training on DVIDS](https://www.dvidshub.net/video/864780/releasable-basemap-tiles-prototype-map-viewer)
