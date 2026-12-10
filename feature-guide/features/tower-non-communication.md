---
name: "Tower (Non-Communication)"
since: "1.0.0"
style:
  - { source_layer: "utility_point", layers: ["!windTurbine*"], where: { subclass: "tower" } }
  # Transmission tower symbols repeat along power transmission lines: a pattern of the Cable layer.
  - { feature: "Cable", layers: ["cable--nonObstruction--powerTransmission"], name: "Transmission tower symbol" }
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Tower", attributes: "non-obstruction / non-communication", geometry: "point" }
views:
  - caption: "Utility pole"
    at: "17/36.883908/-76.357819"
  - caption: "Electric transmission tower"
    at: "16/50.80220/4.21757/88.8/3"
---

RBT chooses the symbol from the data provided. Where power distribution cables and utility towers are separate records, the utility pole symbol is shown (first example). Where the data identifies the lines as power transmission cables, the transmission tower symbol is shown from ZL 9 (1:866,687) (second example).
