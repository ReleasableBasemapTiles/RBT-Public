---
name: "Helipad / Heliport (Closed)"
since: "1.0.0"
style:
  - { feature: "Heliport", layers: ["heliport--icon--label"], where: { type: "closed_heliport" } }
dps:
  - { products: ["JOG", "TM"], feature: "Helipad/ non-hospital", geometry: "point" }
  - { products: ["JOG", "TM"], feature: "Helipad", attributes: "hospital", geometry: "point" }
  - { products: ["ONC", "TPC"], feature: "Heliport", attributes: "all", geometry: "point" }
  - { products: ["TM"], feature: "Heliport", attributes: "all", geometry: "surface" }
views:
  - caption: "Helipad / Heliport (Closed)"
    at: "15/40.468201/-74.466799"
---

Modified from DPS – The DPS only includes the word “CLOSED” with a closed helipad/heliport. RBT modified the “H” symbol for both hospital and general heliports to use shades of gray in the symbol to represent closed features.

Because open helipads/heliports are more important to most map users than closed helipads/heliports, open helipads and heliports are always given preference in first being visible on an RBT map, if feature crowding between opened/closed helipads/heliports is present.

In the example, the square symbol is a closed hospital helipad and the circle is a closed helipad or heliport.
