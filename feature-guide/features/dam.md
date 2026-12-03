---
name: "Dam"
since: "1.0.0"
style:
  - "Dam"
dps:
  - { products: ["ONC", "TPC"], feature: "Dam", attributes: "all", geometry: "curve" }
  - { products: ["ONC", "TPC"], feature: "Dam", attributes: "all", geometry: "point" }
  - { products: ["JOG", "TM"], feature: "Dam", attributes: "hard / transportation", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Dam", attributes: "loose / transportation", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Dam", attributes: "hard / no transportation", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Dam", attributes: "loose / no transportation", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Dam", attributes: "hard", geometry: "point" }
  - { products: ["JOG", "TM"], feature: "Dam", attributes: "loose", geometry: "point" }
  - { products: ["TM"], feature: "Dam", attributes: "hard", geometry: "surface" }
  - { products: ["TM"], feature: "Dam loose", geometry: "surface" }
views:
  - caption: "Hard (Surface)"
    at: "16.2/34.773435/135.07185/-24"
  - caption: "Loose, no transport (Curve)"
    at: "14.3/47.972855/38.000888/13.6"
  - caption: "All (Point)"
    at: "10.4/38.84/-77.9867"
---

**Visibility by size:**

- Curve representation: ≥ 1200 m² = ZL9, ≥ 600 m² = ZL10, ≥ 300 m² = ZL11
