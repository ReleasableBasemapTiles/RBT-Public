---
name: "Elevation Contour"
since: "1.0.0"
style:
  # TOPO does not tag its contour layers, so they are picked by name.
  - { layers: ["elevationContour--*"] }
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Elevation Contour", attributes: "land / index", geometry: "curve" }
views:
  - caption: "Elevation Contour"
    at: "10.05/61.7513/-143.6426"
---

FCODE – Elevation Contour land intermediate (curve); Elevation Contour snow ice index (curve); Elevation Contour snow ice intermediate (curve)

**Contour intervals:**

- ZL 9–10: 200 m
- ZL 11: 100 m
- ZL 12: 50 m (every 4th line is an index line)
- ZL 13–22: 20 m (every 5th line is an index line)
