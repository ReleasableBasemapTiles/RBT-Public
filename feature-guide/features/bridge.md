---
name: "Bridge"
since: "1.0.0"
style:
  - { feature: "Bridge", layers: ["!*notIntact*", "!*trail*"] }
  - { feature: "Road", layers: ["road--major--label", "road--minor--label"], where: { brunnel: "bridge" }, as: "Bridge" }
dps:
  - { products: ["ONC", "TPC"], feature: "Bridge", attributes: "All", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Bridge", attributes: "fixed / non-pedestrian", geometry: "curve" }
  - { products: ["TM"], feature: "Bridge (AQ040)", attributes: "name label" }
views:
  - caption: "Major road"
    at: "18/38.804892/-77.064877/9.5"
    overrides: { OVERLAY: "17/38.804892/-77.064877/9.5" }
  - caption: "Minor road"
    at: "18.63/38.7058569/-77.1598823"
  - caption: "Railway"
    at: "17.76/38.7982/-77.134489/-14.4"
  - caption: "Bridge name"
    at: "12.33/36.98358/-76.48638/-41.6"
---

Modified from DPS – BTIS Volumes 3, 4, and 5 provide additional information on the modification of the bridge feature graphic for digital portrayal.
