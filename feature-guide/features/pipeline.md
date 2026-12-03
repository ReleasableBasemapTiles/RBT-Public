---
name: "Pipeline"
since: "1.0.0"
style:
  - "Pipeline"
dps:
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Pipeline", attributes: "on surface / not water", geometry: "curve" }
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Pipeline", attributes: "on surface / water", geometry: "curve" }
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Pipeline", attributes: "below surface / not water", geometry: "curve" }
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Pipeline", attributes: "below surface / water", geometry: "curve" }
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Pipeline", attributes: "above surface / not water", geometry: "curve" }
  - { products: ["ONC", "TPC", "JOG", "TM"], feature: "Pipeline", attributes: "above surface / water", geometry: "curve" }
views:
  - caption: "On land"
    at: "16.36/39.05699/-77.333812/26"
  - caption: "Under water"
    at: "12.29/54.84585/14.87374/-23"
---
