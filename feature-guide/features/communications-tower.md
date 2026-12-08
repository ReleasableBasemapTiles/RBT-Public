---
name: "Communications Tower"
since: "1.0.0"
style:
  # The tower icon layer: the radar layer is also tagged Tower but has its own page.
  - { feature: "Tower", layers: ["tower--icon"] }
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Tower", attributes: "non-obstruction / communication", geometry: "point" }
views:
  - caption: "Communications tower"
    at: "15/49.00113/12.64955"
---
