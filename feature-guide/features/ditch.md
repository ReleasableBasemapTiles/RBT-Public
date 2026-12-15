---
name: "Ditch"
since: "1.1.0"
style:
  # The waterway layers are shared with rivers, streams and canals: ditches and drains only.
  - { feature: "Ditch", where: { subclass: [ditch, drain] } }
dps:
  - { products: ["TM"], feature: "Ditch", attributes: "perennial", geometry: "curve" }
  - { products: ["TM"], feature: "Ditch", attributes: "intermittent, dry", geometry: "curve" }
views:
  - caption: "Ditch"
    at: "15.45/35.336058/-90.637006"
---


