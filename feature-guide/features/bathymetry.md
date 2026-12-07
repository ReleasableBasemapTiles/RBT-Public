---
name: "Bathymetry"
since: "2.1.0"
style:
  # The bathymetry layers are not tagged with a feature name, so they are picked by id.
  - { layers: ["bathymetry--*"] }
views:
  - caption: "Bathymetry"
    at: "5/21/-158"
---

**Depth bands:** Ocean areas are shaded in 1,000 m depth bands, from light blue for shallow water to dark blue at 10,000 m and deeper. The bands blend into a single light blue by ZL 8, where bathymetry is no longer drawn.
