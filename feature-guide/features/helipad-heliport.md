---
name: "Helipad / Heliport"
since: "1.0.0"
style:
  - { feature: "Heliport", layers: ["heliport--icon--label"], where: { type: "heliport" } }
  - { feature: "Heliport", layers: ["!heliport--icon--label"], where: { subclass: ["heliport", "helipad"] } }
dps:
  - { products: ["JOG", "TM"], feature: "Helipad/ non-hospital", geometry: "point" }
  - { products: ["JOG", "TM"], feature: "Helipad", attributes: "hospital", geometry: "point" }
  - { products: ["ONC", "TPC"], feature: "Heliport", attributes: "all", geometry: "point" }
  - { products: ["TM"], feature: "Heliport", attributes: "all", geometry: "surface" }
views:
  - caption: "Helipad / Heliport"
    at: "13.1/38.90283/-76.84275/87.2"
---

Modified from DPS – RBT only displays hospital helipads at ZL9 (an ONC zoom level) due to potential feature crowding at this zoom level. Both hospital and non-hospital helipads are displayed at ZL10. The ONC/TPC DPS does not include a square (Hospital) heliport symbol until the JOG (Zoom level 11) DPS is used.

In the example, the square symbol is a hospital helipad and the circle is a helipad or heliport.
