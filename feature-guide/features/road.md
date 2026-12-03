---
name: "Road"
since: "1.0.0"
style:
  - { feature: "Road", layers: ["!*notIntact*", "!*loose*", "!ford*"] }
dps:
  - { products: ["ONC", "TPC"], feature: "Road", attributes: "divided", geometry: "curve" }
  - { products: ["ONC", "TPC"], feature: "Road", attributes: "not divided / >=2 lanes", geometry: "curve" }
  - { products: ["ONC", "TPC"], feature: "Road", attributes: "not divided / <=2 lanes", geometry: "curve" }
  - { products: ["JOG"], feature: "Road", attributes: "intact / divided", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Road", attributes: "intact / not divided / all-weather / hard surface / >=4 lanes", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Road", attributes: "intact / not divided / all- weather / hard surface / 2 or 3 lanes", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Road", attributes: "intact / not divided / all-weather / hard surface / 1 lane", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Road", attributes: "intact / street", geometry: "curve" }
  - { products: ["TM"], feature: "Road", attributes: "intact / divided / wide separation", geometry: "curve" }
  - { products: ["TM"], feature: "Road", attributes: "intact / divided / narrow separation", geometry: "curve" }
views:
  - caption: "Road"
    at: "12.55/39.57918/-76.07427/-23.2"
---

In the Overlay style roads are completely opaque from ZL 6 – ZL 12. Starting at ZL 12 the lines will become increasingly transparent through ZL 16 at which point they will have 20% opacity (80% transparent) for all zoom levels greater than ZL16.
