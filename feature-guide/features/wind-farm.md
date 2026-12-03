---
name: "Wind Farm"
since: "1.0.0"
style:
  - "Wind Farm"
dps:
  - { products: ["ONC", "TPC", "JOG"], feature: "Wind Farm", attributes: "non-obstruction", geometry: "surface" }
  - { products: ["TM"], feature: "Wind Farm", attributes: "all", geometry: "surface" }
  - { products: ["ONC", "TPC"], feature: "Wind Farm", attributes: "all", geometry: "point" }
  - { products: ["JOG", "TM"], feature: "Wind Farm", attributes: "intact", geometry: "point" }
views:
  - caption: "Wind Farm"
    at: "11.9/51.72008/1.22187"
---

NOTE for Topographic Dark Styles: Modified from DPS – Surface outline follows surface guidance for a wind farm. Purple shading for the area is an RBT addition does not necessarily denote a vertical obstruction.

There is no area fill color used for wind farms in the Overlay Style. The dashed perimeter line is the only indication of an area-based feature.
