---
title: "Notion: rollup of a rollup across three related tables"
date: "2026-12-10"
topics: [notion]
categories: [notion, rollups, formulas]
---
## 1. Ramblings

- Roll-ups of roll-ups in a Notion database
- We have a 3-level ERD. Let's say 'Datasets', then 'Measures' (within a dataset), then 'Rulings' (at the measure + other stuff level, e.g. strata, geo)
- We have information at the dataset level, like `dataset_id`
- At the lowest level, Rulings, which is linked to Measures, we want to roll up all the way from Datasets
- How can we do it? That's the question



## 2. Answer

- We can use a formula as a property in the third level
  - the logic (pseudo-code) is

    ```
    for this Ruling:
      go to its Measure
        go to that Measure's Dataset
          read the Dataset's dataset_id
    show it here
    ```

  - the real Notion formula on Rulings:

    ```
    prop("measure").map(current.prop("dataset").map(current.prop("dataset_id"))).flat().unique().join(", ")
    ```
- Implementation notes for agents
  - the connector/API cannot create data sources within multi-source databases (so this needs to be done by hand); once created, the connector/API can edit and rename them
- There is another possibility, a rollup of an intermediate formula (option A), but a single formula through both links (option B) is preferred; see References table 1



---

# References

## Ref Table 1

| | A: rollup of a formula | B: formula through both links |
|---|---|---|
| Setup | ❌ 2 columns (Measures + Rulings) | ✅ 1 column (Rulings) |
| Allowed | ✅ | ✅ (multi-source only) |
| Values correct | ✅ | ✅ |
| Filter works | ❌ 0 rows | ✅ |

