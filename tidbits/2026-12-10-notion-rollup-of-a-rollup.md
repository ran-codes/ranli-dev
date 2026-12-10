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

- There are two ways to do this;  
  - a rollup of an intermediate formula (option A) - works with mult-database arhceture
  - a single formula through both links (option B)  - works only with multi-source databases but is more elgant
  - Not feasible is Rollup-of-rollup  this is a feature not supported in Notion
- We here docuemtn the imeplent of Option B which is a single formaula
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
- The result is we can rollup information form the level 1 (Datasets) table

![](orca-paste-1796935624404-62604363-734b-437e-8293-8183b39291b7.png)

---

# References

## Ref 1 - Methods Comparison table


|                | A: rollup of a formula           | B: formula through both links |
| -------------- | -------------------------------- | ----------------------------- |
| Setup          | ❌ 2 columns (Measures + Rulings) | ✅ 1 column (Rulings)          |
| Allowed in one multi-source database | ✅                  | ✅                             |
| Allowed in separate databases        | ✅                  | ❌ `dataset_id is not a valid property` |
| Values correct | ✅                                | ✅                             |
| Filter works   | ❌ 0 rows                         | ✅                             |


## Ref 2 - Agent Implementation instructions

Steps marked 🧑 need a human; the rest an agent can do through the Notion connector/API.

### Option B (preferred) - one formula through both links

```markdown
1. 🧑 Create one database with three data sources: Datasets, Measures, Rulings.
   The connector/API cannot add a data source to a database; do it in the UI
   (+ next to the view tabs → New data source).
2. Agent: on Datasets, add the source property, e.g. `dataset_id` (text).
3. Agent: on Measures, add relation `dataset` → Datasets (two-way).
4. Agent: on Rulings, add relation `measure` → Measures (two-way).
5. Agent: on Rulings, add a formula property named after the source property:
   `prop("measure").map(current.prop("dataset").map(current.prop("dataset_id"))).flat().unique().join(", ")`
   Fails with "not a valid property" if the tables are separate databases → go back to step 1.
6. 🧑 Check values and a filter in the UI. The API returns `formulaResult://`
   references, not values.
```

### Option A - rollup of an intermediate formula

Use only when the tables must stay separate databases. Its filter returned 0 rows in our test.

```markdown
1. Agent: create the three tables (separate databases or one multi-source database;
   multi-source needs 🧑 step 1 of option B).
2. Agent: on Datasets, add the source property, e.g. `dataset_id` (text).
3. Agent: on Measures, add relation `dataset` → Datasets, then rollup
   `dataset_id` (dataset → dataset_id, show original).
4. Agent: on Measures, add formula `dataset_id_formula` = `prop("dataset_id")`.
   A rollup cannot target a rollup (`cannot_rollup_a_rollup`); this formula is the bridge.
5. Agent: on Rulings, add relation `measure` → Measures, then rollup
   `dataset_id` (measure → dataset_id_formula, show original).
6. 🧑 Check values and a filter in the UI. The API returns `rollupResult://`
   references, not values. Expect the filter to fail.
```