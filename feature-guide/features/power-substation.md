---
name: "Power Substation"
since: "1.0.0"
style:
  - "Power Substation"
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Power Substation", attributes: "all", geometry: "point" }
  - { products: ["TM"], feature: "Power Substation", attributes: "all", geometry: "surface" }
views:
  - caption: "Power Substation"
    at: "15.4/38.866959/-77.0114"
---

Modified from DPS – Surface feature is not part of the DPS for a substation. Surface outline follows surface guidance for a power station. Purple shading for the area is an RBT addition.

**Visibility by size:**

- Point: ≥ 16000 m² = ZL9, ≥ 4000 m² = ZL10, ≥ 1000 m² = ZL11, ≥ 250 m² = ZL12, >0 m² = ZL13
- Surface: ≥ 4000 m² = ZL12, ≥ 1000 m² = ZL13, ≥ 250 m² = ZL14, >0 m² = ZL15
- Overlay style: the white dashed outline appears at ZL 12 at 40% opacity, fading to 20% by ZL 16.
