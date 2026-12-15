---
name: "Swamp"
since: "1.0.0"
style:
  - { feature: "Swamp", where: { subclass: [swamp] }, layers: ["!wetland--fill--pattern"] }
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Swamp", attributes: "other", geometry: "surface" }
views:
  - caption: "Swamp"
    at: "11.23/36.5171/-76.4877"
---

In the example the swamp is the green area. The lighter colored (whiteish) area is marsh.

**Visibility:** In the Topographic style, the swamp fill fades in from ZL 7 (1:3,466,751) and is fully opaque from ZL 8 (1:1,733,375). The Dark style shows it from ZL 9 (1:866,687). At smaller scales, wetlands are shown by the Wetland (Small Scale) pattern.
