---
name: "Road (Unpaved)"
since: "1.0.0"
style:
  - { feature: "Road", layers: ["*loose*"] }
dps:
  - { products: ["ONC", "TPC"], feature: "Road", attributes: "divided", geometry: "curve" }
  - { products: ["ONC", "TPC"], feature: "Road", attributes: "not divided / >=2 lanes", geometry: "curve" }
  - { products: ["ONC", "TPC"], feature: "Road", attributes: "not divided / <=2 lanes", geometry: "curve" }
  - { products: ["JOG"], feature: "Road", attributes: "intact / divided", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Road", attributes: "intact / not divided / all-weather / hard surface / >=4 lanes", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Road", attributes: "intact / not divided / all-weather / hard surface / 2 or 3 lanes", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Road", attributes: "intact / not divided / all-weather / hard surface / 1 lane", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Road", attributes: "intact / street", geometry: "curve" }
  - { products: ["TM"], feature: "Road", attributes: "intact / divided / wide separation", geometry: "curve" }
  - { products: ["TM"], feature: "Road", attributes: "intact / divided / narrow separation", geometry: "curve" }
views:
  - caption: "State highway"
    at: "15.5/65.502867/-148.702732"
  - caption: "Tertiary road"
    at: "16/45.651235/-68.733986/-9.6"
  - caption: "Residential road"
    at: "15.7/38.818258/-77.679327/-70.4"
---

In the Overlay style roads are completely opaque from ZL 6 – ZL 12. Starting at ZL 12 the lines will become increasingly transparent through ZL 16 at which point they will have 20% opacity (80% transparent) for all zoom levels greater than ZL16.
