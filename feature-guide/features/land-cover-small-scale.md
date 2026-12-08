---
name: "Land Cover (Small Scale)"
since: "2.1.0"
style:
  # The small-scale land cover layer is not tagged with a feature name, so it is picked by id.
  - { layers: ["landcover--smallScale--*"] }
views:
  - caption: "Land Cover (Small Scale)"
    at: "5/36.8/-118.5"
---

Generalized land cover, drawn at small scales in five classes: barren, crop, grass, ice and shrub, with all other land cover in a single green.

**Visibility:** Fully opaque through ZL 7, then fades out by ZL 10 as individual area features are used to portray the land cover.
