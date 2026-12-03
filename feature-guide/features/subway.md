---
name: "Subway"
since: "1.0.0"
style:
  - { feature: "Railway", layers: ["subway*"] }
dps:
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / broad, standard / electrified / >=2 tracks", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / broad, standard / electrified / 1 track", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / narrow / electrified / >=2 tracks", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / narrow / electrified / 1 track", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / broad, standard / non-electrified / >=2 tracks", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / broad, standard / non-electrified / 1 track", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / narrow / non-electrified / >=2 tracks", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / narrow / non-electrified / 1 track", geometry: "curve" }
views:
  - caption: "Subway"
    at: "17.56/40.704625/-73.986491/-95.2"
---

Subways are not a feature provided in current DPS documents. They are an important feature for soldiers to be aware of in urban environments. The RBT Team developed the subway feature style in a manner that allows the feature to be distinct from standard railways and unique enough so that it will not easily be confused with other features. The RBT team will provide subways as a proposed new feature in the BTIS Volume 3,4, and 5 documents.

**Visibility by size:**

- Size dependent: ≥ 40000 m² = ZL11, ≥ 10000 m² = ZL12, ≥ 2500 m² = ZL13, ≥ 625 m² = ZL14, >0 m² = ZL15
