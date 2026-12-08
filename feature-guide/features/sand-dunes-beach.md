---
name: "Sand Dunes / Beach"
since: "1.0.0"
style:
  # One row: the Overlay label layer is tagged "Sands Dunes", so pick the layers by id.
  - { layers: ["landcover--fill--pattern*", "landcover--label", "sandDunes--unknown--label"], where: { subclass: [beach, dune, dune_system, sand] }, as: "Sand Dunes" }
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Sand Dunes", attributes: "unknown", geometry: "surface" }
views:
  - caption: "Sand dunes"
    at: "11.11/32.8512/-115.0354"
  - caption: "Beach"
    at: "15.83/25.778418/-80.12986/-80.8"
---

**Overlay Style:** Surface area feature graphics are not used for sand dunes or beaches in the Overlay style. Only labels are used to denote sand dunes or beaches when portrayed with this style.

**Visibility by size (Dark style):**

- Size dependent: ≥ 15,625,000 m² = ZL4, ≥ 0 m² = ZL9
