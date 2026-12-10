---
name: "Wetland (Small Scale)"
since: "1.0.0"
style:
  # Small scales only (up to ZL 8): the Marsh / Bog, Swamp and Rice Field pages cover the rest.
  # Topographic names wetlands with its land-cover label layer; Dark and Overlay with wetland--label.
  - { name: "Wetland", layers: ["wetland--*", "landcover--label"], where: { subclass: [bog, marsh, reedbed, saltmarsh, wet_meadow, wetland, unknown_wetland, swamp, mangrove, rice, paddy] }, max_zoom: 8 }
dps:
  - { products: ["GNC", "JNC"], document: "NGA.SIG.0042_1.0_JNCGNC" }
views:
  - caption: "Wetland (Small Scale)"
    at: "6.94/25.757/-80.561"
---
