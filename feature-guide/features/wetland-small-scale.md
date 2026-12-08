---
name: "Wetland (Small Scale)"
since: "1.0.0"
style:
  # The low-zoom wetland pattern only; the Marsh / Bog, Swamp and Rice Field pages cover the rest.
  - { feature: "Bog", layers: ["wetland--*"], where: { subclass: [bog] } }
  - { feature: "Marsh", layers: ["wetland--*"], where: { subclass: [marsh, reedbed, saltmarsh, wet_meadow, wetland, unknown_wetland] } }
  - { feature: "Swamp", layers: ["wetland--*"], where: { subclass: [swamp, mangrove] } }
  - { feature: "Rice Field", layers: ["wetland--*"], where: { subclass: [rice, paddy] } }
dps:
  - { products: ["GNC", "JNC"], document: "NGA.SIG.0042_1.0_JNCGNC" }
views:
  - caption: "Wetland (Small Scale)"
    at: "8/25.904/-80.595"
---
