---
name: "Bus Station"
since: "1.0.0"
style:
  - { feature: "Transportation Station", where: { subclass: "bus_station" } }
dps:
  - { products: ["JOG", "TM"], feature: "Transportation Station/ non-obstruction", attributes: "intact", geometry: "surface" }
views:
  - caption: "Bus Station"
    at: "16.6/38.766785/-77.169203/-20"
---

**Overlay Style:** Opacity of the outline begins at 100% at ZL 12 until it is at 50% at ZL 16 and more zoomed in. There is no fill for this feature using the Overlay style.

**Visibility by size:**

- Size dependent: ≥ 40000 m² = ZL11, ≥ 10000 m² = ZL12, ≥ 2500 m² = ZL13, ≥ 625 m² = ZL14, ≥ 0 m² = ZL15
