---
name: "Marsh / Bog"
since: "1.0.0"
style:
  - { feature: "Marsh", where: { subclass: [marsh, reedbed, saltmarsh, wet_meadow, wetland, unknown_wetland] } }
  - { feature: "Bog", where: { subclass: [bog] } }
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Marsh", attributes: "all", geometry: "surface" }
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Bog", attributes: "all", geometry: "surface" }
views:
  - caption: "Marsh / Bog"
    at: "14.83/36.5745/-76.4778"
---
