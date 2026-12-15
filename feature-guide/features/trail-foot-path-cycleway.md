---
name: "Trail / Foot Path / Cycleway"
since: "1.0.0"
revised: ["1.1.0"]
changes:
  - { version: "1.1.0", note: "Bridges and tunnels for trails, foot paths and cycleways added" }
style:
  - "Trail"
  - { feature: "Bridge", layers: ["*trail*"] }
  # The tunnel halo is shared with roads and tracks: paths, footways, bridleways, steps and cycleways only.
  - { feature: "Tunnel", layers: ["*trail*"], where: { subclass: [path, footway, bridleway, steps, cycleway] } }
dps:
  - { products: ["TM"], feature: "Trail", attributes: "all", geometry: "curve" }
  - { products: ["TM"], feature: "Bridge", attributes: "pedestrian", geometry: "curve" }
  - { products: ["TM"], feature: "Tunnel", attributes: "railway, pedestrian, other", geometry: "curve" }
views:
  - caption: "Foot path"
    at: "15.35/38.895993/-77.062134"
  - caption: "Foot path at a ford"
    at: "18.06/38.917248/-77.083325/110"
  - caption: "Cycleway with name"
    at: "17.62/41.889052/-87.963067"
  - caption: "Bridge"
    at: "17.55/32.722455/-117.149325/-44.8"
  - caption: "Tunnel"
    at: "19/32.731259/-117.151418"
---
