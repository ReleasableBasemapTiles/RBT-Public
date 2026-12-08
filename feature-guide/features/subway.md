---
name: "Subway"
since: "1.0.0"
style:
  # Picked by attribute, not by feature: the subway layers are tagged Railway (AN010), but subways have no DPS feature or FCODE.
  - { layers: ["subway*"], where: { subclass: subway } }
dps:
  - { products: ["JOG", "TM"], feature: "N/A" }
views:
  - caption: "Subway"
    at: "17.56/40.704625/-73.986491/-95.2"
---

Subways are not a feature provided in current DPS documents. They are an important feature for soldiers to be aware of in urban environments. The RBT Team developed the subway feature style in a manner that allows the feature to be distinct from standard railways and unique enough so that it will not easily be confused with other features. The RBT team will provide subways as a proposed new feature in the BTIS Volume 3,4, and 5 documents.
