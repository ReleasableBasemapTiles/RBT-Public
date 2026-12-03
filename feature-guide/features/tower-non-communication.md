---
name: "Tower (Non-Communication)"
since: "1.0.0"
style:
  - { source_layer: "utility_point", layers: ["!windTurbine*"], where: { subclass: "tower" } }
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Tower", attributes: "non-obstruction / non-communication", geometry: "point" }
views:
  - caption: "Utility pole"
    at: "17/36.883908/-76.357819"
  - caption: "Electric transmission tower"
    at: "16/50.803967/4.217532/88.8/3"
---

RBT chooses the symbol from the data provided. Where power distribution cables and utility towers are separate records, the utility pole symbol is shown (first example). Where the data identifies the lines as power transmission cables, the transmission tower symbol is shown from ZL 10 (1:433,343) (second example).
