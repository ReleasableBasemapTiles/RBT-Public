---
name: "Cropland / Farmland"
since: "1.1.0"
style:
  - { feature: "Cropland", where: { subclass: [farmland] } }
  - { feature: "Farmland", where: { subclass: [farmland] } }
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Crop Land", attributes: "Permanent irrigation", geometry: "surface" }
views:
  - caption: "Cropland"
    at: "12.12/40.92011/-83.69635"
---

**Visibility by size (Dark and Overlay styles):**

- Labels are size dependent: ≥ 1,562,500 m² = ZL12, ≥ 390,625 m² = ZL13, ≥ 97,656 m² = ZL14, ≥ 24,414 m² = ZL15, ≥ 6,104 m² = ZL16, ≥ 1,526 m² = ZL17, ≥ 0 m² = ZL18
