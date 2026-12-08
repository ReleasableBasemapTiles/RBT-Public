---
name: "Railway Tunnel / Subway (Not Intact)"
since: "1.0.0"
style:
  - { feature: "Tunnel", layers: ["tunnel--railway*"] }
  # Not-intact subways are drawn by the subway layers in reverse contrast. Subways have no DPS feature or FCODE.
  - name: "Subway (not intact)"
    layers: ["subway*"]
    where:
      subclass: subway
      dps_type:
        - railway_not-intact_broadstandard_nonelectrified_singletrack
        - railway_not-intact_broadstandard_electrified_singletrack
        - railway_not-intact_broadstandard_nonelectrified_multipletracks
        - railway_not-intact_broadstandard_electrified_multipletracks
        - railway_not-intact_narrow_electrified_singletrack
        - railway_not-intact_narrow_electrified_multipletracks
        - railway_not-intact_narrow_nonelectrified_singletrack
        - railway_not-intact_narrow_nonelectrified_multipletracks
dps:
  - { products: ["TM"], feature: "Tunnel", attributes: "railway, pedestrian, other / not intact", geometry: "curve" }
  - { products: ["TM"], feature: "N/A", attributes: "subway / not intact" }
views:
  - caption: "Disused railway tunnel"
    at: "15.74/40.636814/44.671238/110"
  - caption: "Unfinished railway tunnel"
    at: "17/39.12415/-84.54497"
  - caption: "Subway under construction"
    at: "18.5/40.808111/-73.946325/27"
---

The RBT style for portraying not intact railway tunnels and subways differs from the TM DPS by using a reverse contrast color scheme for these features where the standard dashed line color and the background color are reversed, and a label is placed on the feature.
