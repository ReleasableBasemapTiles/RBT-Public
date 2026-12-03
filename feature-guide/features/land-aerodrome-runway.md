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
    at: "10/38.8901/-77.4439/104.6"
  - caption: "Surface with runways (ZL 11)"
    at: "11/38.914306/-77.446728/104.6"
  - caption: "Surface with runways (ZL 12)"
    at: "12/38.921593/-77.48912/104.6"
---

(Runway) known (point); Land Aerodrome runway pattern unknown (point); Runway major (curve)
