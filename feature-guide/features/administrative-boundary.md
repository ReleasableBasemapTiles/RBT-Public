---
name: "Administrative Boundary"
since: "1.0.0"
style:
  # The country and state names tagged with this feature are not boundary labels.
  - { feature: "Administrative Boundary", layers: ["!*label*"] }
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Administrative Boundary", attributes: "international", geometry: "curve" }
views:
  - caption: "International"
    at: "9.99/36.872755/73.542652"
  - caption: "Other separation"
    at: "10.76/32.720598/79.293826/72"
---


