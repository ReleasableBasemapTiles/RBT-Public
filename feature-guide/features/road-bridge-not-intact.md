---
name: "Road / Bridge (Not Intact)"
since: "1.0.0"
style:
  - { feature: "Road", layers: ["*notIntact*"] }
  - { feature: "Bridge", layers: ["*notIntact*", "!*railway*"] }
dps:
  - { products: ["JOG", "TM"], feature: "Bridge", attributes: "fixed / non-pedestrian / not intact", geometry: "curve" }
  - { products: ["JOG"], feature: "Road", attributes: "not intact / divided", geometry: "curve" }
  - { products: ["JOG"], feature: "Road", attributes: "not intact / not divided", geometry: "curve" }
views:
  - caption: "Destroyed bridge"
    at: "13.5/39.21962/-76.524846"
  - caption: "Destroyed road"
    at: "14/32.723244/22.618414/85.4"
---

The RBT style for portraying damaged or destroyed roads and bridges differs from the TM DPS by using a “Highlighter Yellow” background color on these features so that the map viewer can more easily see that the features are not fully functional. RBT styles also maintain the style of the original feature, which differs from the TM DPS document which uses different styles for roads with various numbers of lanes and only 2 styles for not intact roads.

**Labels:** Motorways, trunk and primary roads are labelled from ZL 12 (1:108,335), secondary roads from ZL 13 (1:54,167), tertiary roads and links from ZL 14 (1:27,083), and other roads from ZL 15 (1:13,541).
