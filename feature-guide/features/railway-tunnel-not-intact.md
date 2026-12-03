---
name: "Railway Tunnel (Not Intact)"
since: "1.0.0"
style:
  - { feature: "Tunnel", layers: ["tunnel--railway*"] }
dps:
  - { products: ["TM"], feature: "Tunnel", attributes: "railway, pedestrian, other / not intact", geometry: "curve" }
views:
  - caption: "Disused subway tunnel"
    at: "19/43.15396/-77.61764"
  - caption: "Unfinished subway tunnel"
    at: "17/39.12415/-84.54497"
---

The RBT style for portraying not intact railways tunnels differs from the TM DPS by using a reverse contrast color scheme for these features where the standard dashed line color and the background color are reversed, and a label is placed on the feature.
