---
name: "Railway Tunnel"
since: "1.0.0"
style:
  # The tunnel layers draw intact railway tunnels as dark dashes on a light halo.
  - name: "Railway Tunnel"
    feature: "Tunnel"
    layers: ["tunnel--railway*"]
    where:
      dps_type:
        - sidetrack_intact_broadstandard_nonelectrified
        - sidetrack_intact_broadstandard_electrified
        - sidetrack_intact_narrow_nonelectrified
        - sidetrack_intact_narrow_electrified
        - railway_intact_broadstandard_nonelectrified_singletrack
        - railway_intact_broadstandard_electrified_singletrack
        - railway_intact_broadstandard_nonelectrified_multipletracks
        - railway_intact_broadstandard_electrified_multipletracks
        - railway_intact_narrow_electrified_singletrack
        - railway_intact_narrow_electrified_multipletracks
        - railway_intact_narrow_nonelectrified_singletrack
        - railway_intact_narrow_nonelectrified_multipletracks
  # The railway name label, on the tunnel's line.
  - name: "Railway Tunnel"
    feature: "Railway"
    as: "Tunnel"
    layers: ["railway--label"]
    where:
      brunnel: tunnel
      dps_type:
        - railway_intact_broadstandard_nonelectrified_singletrack
        - railway_intact_broadstandard_electrified_singletrack
        - railway_intact_broadstandard_nonelectrified_multipletracks
        - railway_intact_broadstandard_electrified_multipletracks
        - railway_intact_narrow_electrified_singletrack
        - railway_intact_narrow_electrified_multipletracks
        - railway_intact_narrow_nonelectrified_singletrack
        - railway_intact_narrow_nonelectrified_multipletracks
dps:
  - { products: ["ONC", "TPC"], feature: "Tunnel", attributes: "railway", geometry: "curve" }
  - { products: ["JOG", "TM"], feature: "Tunnel", attributes: "road and railway", geometry: "curve" }
views:
  - caption: "Railway Tunnel"
    at: "14/39.9010/-105.6600"
---
