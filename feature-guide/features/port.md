---
name: "Port"
since: "1.0.0"
style:
  - "Port"
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Port", attributes: "all", geometry: "surface" }
  - { products: ["ONC", "TPC"], feature: "Port", attributes: "all", geometry: "point" }
  - { products: ["JOG", "TM"], feature: "Port", attributes: "intact", geometry: "point" }
views:
  - caption: "Port"
    at: "11/40.69/-74.1319"
---

Overlay style surface features only include an outline of the area of the ports.

**Visibility by size:**

- Area is size dependent: ≥ 6,250,000 m² = ZL9, ≥ 1,562,500 m² = ZL10, ≥ 390,625 m² = ZL11, ≥ 97,676 m² = ZL12, ≥ 24,419 m² = ZL13, ≥ 6,104 m² = ZL14, ≥ 1,526 m² = ZL15, >0 m² = ZL16
- The point is shown one zoom level before the area.
