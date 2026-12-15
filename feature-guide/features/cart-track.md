---
name: "Cart Track, Cart Track Bridge / Tunnel"
since: "1.0.0"
revised: ["1.1.0"]
style:
  - "Track"
  # The bridge and tunnel layers are shared with other roads: tracks only.
  - { feature: "Bridge", layers: ["*track*"], where: { subclass: track } }
  - { feature: "Tunnel", layers: ["*track*"], where: { subclass: track } }
dps:
  - { products: ["TM"], feature: "Cart Track", attributes: "all", geometry: "curve" }
views:
  - caption: "Cart track"
    at: "15.81/32.734942/-116.478545"
  - caption: "Tunnel"
    at: "15.81/32.734942/-116.478545"
  - caption: "Bridge"
    at: "17/32.581881/-116.563359"
---


