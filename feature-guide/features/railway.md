---
name: "Railway"
since: "1.0.0"
style:
  - { feature: "Railway", layers: ["!*notIntact*", "!subway*"] }
dps:
  - { products: ["ONC", "TPC"], feature: "Railway", attributes: ">=2 tracks", geometry: "curve" }
  - { products: ["ONC", "TPC"], feature: "Railway", attributes: "1 track", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / broad, standard / electrified / >=2 tracks", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / broad, standard / electrified / 1 track", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / narrow / electrified / >=2 tracks", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / narrow / electrified / 1 track", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / broad, standard / non-electrified / >=2 tracks", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / broad, standard / non-electrified / 1 track", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / narrow / non-electrified / >=2 tracks", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Railway", attributes: "intact / narrow / non-electrified / 1 track", geometry: "curve" }
views:
  - caption: "Railway"
    at: "17/38.902509/-77.004644/-74.4"
---


