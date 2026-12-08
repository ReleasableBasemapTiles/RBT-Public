---
name: "Subway (Not Intact)"
since: "1.0.0"
style:
  # The subway layers draw not-intact lines in reverse contrast. They are tagged Railway (AN010),
  # but subways have no DPS feature or FCODE, so they are picked by attribute.
  - name: "Subway (Not Intact)"
    layers: ["subway*"]
    where:
      subclass: subway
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
  # The not-intact label adds the status from the data, e.g. "Subway (construction)".
  - name: "Subway (Not Intact)"
    layers: ["railway--notIntact--label"]
    where:
      subclass: subway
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
  - { products: ["JOG", "TM"], feature: "N/A" }
views:
  - caption: "Subway under construction"
    at: "18.5/40.808111/-73.946325/27"
---

Subways are not a feature provided in current DPS documents. Not intact subways use the subway style with a reverse contrast color scheme, where the dot color and the line color are reversed.
