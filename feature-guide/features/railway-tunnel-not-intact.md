---
name: "Railway Tunnel (Not Intact)"
since: "1.0.0"
style:
  # The tunnel layers draw not-intact railway tunnels in reverse contrast from ZL 11.
  - name: "Railway Tunnel (Not Intact)"
    feature: "Tunnel"
    layers: ["tunnel--railway*"]
    where:
      dps_type:
        - sidetrack_not-intact_broadstandard_nonelectrified
        - sidetrack_not-intact_broadstandard_electrified
        - sidetrack_not-intact_narrow_nonelectrified
        - sidetrack_not-intact_narrow_electrified
        - railway_not-intact_broadstandard_nonelectrified_singletrack
        - railway_not-intact_broadstandard_electrified_singletrack
        - railway_not-intact_broadstandard_nonelectrified_multipletracks
        - railway_not-intact_broadstandard_electrified_multipletracks
        - railway_not-intact_narrow_electrified_singletrack
        - railway_not-intact_narrow_electrified_multipletracks
        - railway_not-intact_narrow_nonelectrified_singletrack
        - railway_not-intact_narrow_nonelectrified_multipletracks
  # The not-intact label adds the status from the data, e.g. "(DISUSED)".
  - name: "Railway Tunnel (Not Intact)"
    feature: "Railway"
    as: "Tunnel"
    layers: ["railway--notIntact--label"]
    where:
      brunnel: tunnel
      dps_type:
        - sidetrack_not-intact_broadstandard_nonelectrified
        - sidetrack_not-intact_broadstandard_electrified
        - sidetrack_not-intact_narrow_nonelectrified
        - sidetrack_not-intact_narrow_electrified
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
views:
  - caption: "Disused railway tunnel"
    at: "15.74/40.636814/44.671238/110"
  - caption: "Unfinished railway tunnel"
    at: "17/39.12415/-84.54497"
---

The RBT style for portraying not intact railway tunnels differs from the TM DPS by using a reverse contrast color scheme for these features where the standard dashed line color and the background color are reversed, and a label is placed on the feature.
