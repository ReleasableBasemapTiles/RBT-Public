---
name: "Administrative Subdivision"
since: "1.0.0"
style:
  # The state and province names tagged with this feature are not boundary labels.
  - { feature: "Administrative Subdivision", layers: ["adminSub--firstOrder--*", "!*label*"], name: "First-order subdivision" }
  - { feature: "Administrative Subdivision", layers: ["adminSub--secondOrder--*", "!*label*"], name: "Second-order subdivision" }
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Administrative Subdivision", attributes: "first-order", geometry: "curve" }
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Administrative Subdivision", attributes: "second-order", geometry: "curve" }
views:
  - caption: "First order"
    at: "13/38.944192/-77.107318/-48.8"
  - caption: "Second order"
    at: "14.3/39.05202/-77.334002/-52.8"
---

DPS lists Administrative Subdivisions as surface (area) features rather than curve (line) features.
