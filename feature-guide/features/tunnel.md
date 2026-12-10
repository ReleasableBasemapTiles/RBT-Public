---
name: "Tunnel (Road)"
since: "1.0.0"
style:
  # Railway tunnels have their own pages: Railway Tunnel and Railway Tunnel (Not Intact).
  - { feature: "Tunnel", layers: ["!tunnel--trail", "!tunnel--railway*"] }
  - { feature: "Road", layers: ["road--major--label", "road--minor--label"], where: { brunnel: "tunnel" }, as: "Tunnel" }
dps:
  - { products: ["ONC", "TPC"], feature: "Tunnel", attributes: "railway, road, other", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Tunnel", attributes: "road, road and railway, taxiway", geometry: "curve" }
  - { products: ["TM"], feature: "Tunnel (AQ130)", attributes: "name label" }
views:
  - caption: "Tunnel"
    at: "13.5/36.99049/-76.31126/54"
  - caption: "Tunnel name"
    at: "15/36.951264/-76.406715/-109.6"
---

Modified from DPS – Tunnels have no ‘wings’ on either end. BTIS Volume 3 provides additional information on the modification of the tunnel feature graphic for digital portrayal.
