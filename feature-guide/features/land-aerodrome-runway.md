---
name: "Land Aerodrome / Runway"
since: "1.0.0"
style:
  - "Land Aerodrome"
  - { feature: "Runway", layers: ["!*notIntact*"] }
dps:
  - { products: ["ONC", "TPC"], feature: "Land Aerodrome", attributes: "major", geometry: "point" }
  - { products: ["ONC", "TPC"], feature: "Land Aerodrome", attributes: "minor", geometry: "point" }
  - { products: ["JOG"], feature: "Land Aerodrome", attributes: "all", geometry: "surface" }
  - { products: ["JOG"], feature: "Land Aerodrome", attributes: "runway pattern" }
  - { products: ["TM"], feature: "Land Aerodrome", attributes: "all", geometry: "surface" }
  - { products: ["TM"], feature: "Runway", attributes: "intact", geometry: "surface" }
views:
  - caption: "Point (ZL 10)"
    at: "10/38.9715/-77.4558"
  - caption: "Surface with runways (ZL 11)"
    at: "11/38.9531/-77.4565"
  - caption: "Surface with runways (ZL 12)"
    at: "12/38.9475/-77.46"
---
