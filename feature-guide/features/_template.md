---
# Copy this file to features/<feature-name>.md (lowercase, dashes) and fill it in.
# Lines starting with # are comments. Zoom levels, scales and FCODEs come from
# the styles, so they are not written here.

name: "Example Feature"          # page title
since: "2.2.0"                   # RBT version the feature first appeared in
# revised: ["2.3.0"]            # optional: versions that visibly changed it (set by hand)
# removed: "2.4.0"               # optional: version it was taken out (the page stays, marked removed)
# changes:                       # optional: notes shown on the page and on "Changes by version"
#   - { version: "2.3.0", note: "Thinner outline at ZL 14+" }

style:
  # Which style layers this page covers: a feature:name from the styles' layer
  # metadata, optionally narrowed by layer id patterns (* wildcard, ! to exclude).
  - "Bridge"
  - { feature: "Road", layers: ["*notIntact*"] }
  # - { layers: ["road--pedestrian--line3"] }      # layers with no feature:name

dps:                             # optional: the DPS portrayal this follows, one entry per line
  - { products: ["JOG", "TM"], feature: "Bridge", attributes: "fixed / non-pedestrian", geometry: "curve" }
  # products: GNC, JNC, ONC, TPC, JOG, TM · geometry: point, curve, surface (or a list)
  # document: "NGA.SIG.0042_1.0_JNCGNC"            # optional, for a document that is not a DPS

views:
  # One row of example images per view. To pick a spot, open it in the viewer
  # (https://tileserver.releasablebasemaptiles.io), pan and zoom, and paste the URL
  # or just the part after "#": zoom/lat/lon[/bearing[/pitch]]. The build reports
  # views where the feature is far from the centre, and marks styles that do not draw it.
  - caption: "Example – Major Road"
    at: "https://tileserver.releasablebasemaptiles.io/styles/RBT-TOPO/?vector#18/38.804892/-77.064877/9.5"
    # overrides: { OVERLAY: "17/38.804892/-77.064877/9.5" }  # optional: another spot for one style
    # styles: ["TOPO", "DARK"]                                # optional: only these styles
---

Notes about the feature, in Markdown.

**Overlay Style:** a note that applies to one style.
