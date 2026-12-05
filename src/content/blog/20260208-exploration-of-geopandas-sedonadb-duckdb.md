---
title: "Exploration of GeoPandas vs. SedonaDB vs. DuckDB"
description: "Comparing GeoPandas, SedonaDB, and DuckDB for validating a real-world geospatial analysis involving spatial joins and nearest-neighbor queries."
date: 2026-02-08
role: "Author"
org: "Montgomery Parks"
links:
  - label: "LinkedIn article"
    url: "https://www.linkedin.com/pulse/exploration-geopandas-vs-sedonadb-duckdb-carter-hughes-unnee/"
tags: ["spatial", "data engineering", "geopandas", "sedonadb", "duckdb"]
draft: false
featured: true
notify: true
---

I had been itching to try [SedonaDB](https://sedona.apache.org/latest/blog/2025/09/24/introducing-sedonadb-a-single-node-analytical-database-engine-with-geospatial-as-a-first-class-citizen/) from [Apache Sedona](https://sedona.apache.org/) since its release last year. SedonaDB is a single-node analytical database engine. In other words, it is a database you can spin up on an individual computer, such as a laptop, for data analysis and much more.

As a frequent user of [DuckDB](https://duckdb.org/) and its [spatial extension](https://duckdb.org/docs/stable/core_extensions/spatial/overview), I was curious about how SedonaDB compared for many of the same use cases.

The opportunity to explore SedonaDB came when my colleague [Tiffany Wu](https://www.linkedin.com/in/tiffanywu6) and I needed to double-check the results of a geospatial analysis. We had first used the ArcGIS API for Python's spatially enabled dataframe because the input data was served as feature layers, and later rewrote it to use GeoPandas. We needed to use GeoPandas because it provides the `sjoin_nearest` method for nearest-neighbor queries.

After the rewrite, we encountered some inconsistent results. In retrospect, the inconsistency came from a trivial coding mistake of ours, but we needed a second method to validate the results. Enter SedonaDB.

The analysis recalculated the "Location Code" and "Park Code" for 7,566 park structures, which in this case were inlets, outlets, and manholes. At [Montgomery Parks](https://montgomeryparks.org/), each park is assigned a unique three-character code such as "A01". Other park locations, including geographically relevant areas inside or outside parks such as Brookside Gardens, receive codes as well.

The Location Code is determined by the lowest-resolution geographic area in which a structure resides:

1. First priority is given to the park location.
2. Second priority is given to the park.
3. Third priority is given to the park if the structure is within 100 feet.

This is entirely a geospatial analysis involving three spatial joins, including one qualified nearest-neighbor join. Park Code follows a similar process but ignores park locations. We also calculated the nearest park for every structure so we could review the results because the nearest-neighbor query was the part we initially suspected.

## Code comparison

The following examples show how the same geospatial analysis can be performed with GeoPandas, SedonaDB, and DuckDB.

### GeoPandas

```python
gdf_out = (
    gdf_structures
    # 1) Location intersect -> PL_CODE
    .sjoin(
        gdf_locations[["PL_CODE", "geometry"]],
        how="left",
        predicate="intersects",
    )
    .drop(columns=["index_right"])
    # 2) Park intersect -> PARK_CODE
    .sjoin(
        gdf_parks[["PARK_CODE", "geometry"]],
        how="left",
        predicate="intersects",
    )
    .drop(columns=["index_right"])
    # 3) Nearest neighbor park -> PARK_CODE_near & dist_to_park
    .sjoin_nearest(
        gdf_parks[["PARK_CODE", "geometry"]].rename(
            columns={"PARK_CODE": "PARK_CODE_near"}
        ),
        how="left",
        distance_col="dist_to_park",
    )
    .sort_values(["OBJECTID", "dist_to_park"])
    .drop_duplicates(subset=["OBJECTID"], keep="first")
    # 4) Collapse and apply the 100ft conditional logic
    .assign(
        PARK_CODE=lambda _df: np.select(
            [
                _df["PARK_CODE"].notna(),
                _df["dist_to_park"] <= 100,
            ],
            [
                _df["PARK_CODE"],
                _df["PARK_CODE_near"],
            ],
            default=pd.NA,
        ),
        LOCATION_CODE=lambda _df: np.select(
            [
                _df["PL_CODE"].notna(),
                _df["PARK_CODE"].notna(),
            ],
            [
                _df["PL_CODE"],
                _df["PARK_CODE"],
            ],
            default=pd.NA,
        ),
    )
    .drop(columns=["PARK_CODE_near", "PL_CODE"])
)

gdf_out
```

### SedonaDB

```sql
SELECT
    s."OBJECTID",
    s.geometry,
    COALESCE(
        p_intersect."PARK_CODE",
        CASE
            WHEN ST_Distance(s.geometry, p_near.geometry) <= 100
            THEN p_near."PARK_CODE"
            ELSE NULL
        END
    ) AS "PARK_CODE",
    COALESCE(
        loc."PL_CODE",
        p_intersect."PARK_CODE",
        CASE
            WHEN ST_Distance(s.geometry, p_near.geometry) <= 100
            THEN p_near."PARK_CODE"
            ELSE NULL
        END
    ) AS "LOCATION_CODE",
    ST_Distance(s.geometry, p_near.geometry) AS "dist_to_park"
FROM structures s
LEFT JOIN locations loc
  ON ST_Intersects(s.geometry, loc.geometry)
LEFT JOIN parks p_intersect
  ON ST_Intersects(s.geometry, p_intersect.geometry)
INNER JOIN parks p_near
  ON ST_KNN(s.geometry, p_near.geometry, 1, false);
```

### DuckDB

```sql
SELECT
    s.OBJECTID,
    s.geometry,
    -- Use the same park code, else nearest park code if within 100ft
    COALESCE(
        p_intersect.PARK_CODE,
        CASE WHEN p_near.dist_to_park <= 100
             THEN p_near.PARK_CODE
             ELSE NULL
        END
    ) AS PARK_CODE
    -- Use PL_CODE if exists else PARK_CODE
    ,COALESCE(
        loc.PL_CODE,
        p_intersect.PARK_CODE,
        CASE WHEN p_near.dist_to_park <= 100
             THEN p_near.PARK_CODE
             ELSE NULL
        END
    ) AS LOCATION_CODE
    ,p_near.dist_to_park AS DISTANCE_TO_PARK
FROM structures s
-- 1) Location intersect -> PL_CODE
LEFT JOIN locations loc
    ON ST_Intersects(s.geometry, loc.geometry)
-- 2) Park intersect -> PARK_CODE
LEFT JOIN parks p_intersect
    ON ST_Intersects(s.geometry, p_intersect.geometry)
-- 3) Nearest park using DuckDB's lateral join
-- that effectively replicates the KNN logic
CROSS JOIN LATERAL (
    SELECT
        p.PARK_CODE,
        ST_Distance(s.geometry, p.geometry) AS dist_to_park
    FROM parks p
    ORDER BY dist_to_park
    LIMIT 1
) p_near
```

GeoPandas and SedonaDB produced identical results, while DuckDB produced 15 additional matches to the nearest-park join even after some tinkering. I also noticed that the distance measurements differed slightly, but only after the sixth decimal place for units of a foot.

SedonaDB successfully double-checked the GeoPandas results. The difference in DuckDB is surprising given that both GeoPandas and the DuckDB spatial extension rely on GEOS, so I would be interested in investigating the root cause.

All three ran quickly on my laptop: approximately 0.2, 0.3, and 1.9 seconds respectively. At this small data volume, however, performance is not the primary consideration. Code sustainability is more important.

The GeoPandas code is much more verbose because it is procedural and the order of operations must be specified chronologically. Most GeoPandas workflows should be method-chained for the same performance and sustainability reasons that method chaining is recommended for pandas; otherwise, the code would be even longer.

SedonaDB and DuckDB leverage declarative SQL, so the analysis is significantly less verbose. SQL is also easier to learn for strict data analysis, at least from what I have seen firsthand in my organization, and it has growing applicability across roles. That shared language is an important sustainability advantage. For this reason, I am increasingly steering toward SQL for these types of analyses when possible, and SedonaDB and DuckDB make that an easier decision.

## Additional thoughts on SedonaDB vs. DuckDB

After this exploration, SedonaDB is my new potential favorite for spatial SQL, and I am excited to see where it grows. It grants me many of the comforts of PostGIS or Apache Sedona Spark without the overhead, much like DuckDB. It also includes spatial-first functions such as `ST_KNN`, which leads to a simpler and more efficient nearest-neighbor join.

SedonaDB is natively interoperable with a GeoPandas GeoDataFrame, while DuckDB relies on [Apache Arrow](https://arrow.apache.org/) as an intermediate format to recognize geometry types through GeoArrow:

```python
sd = connect()

sd_parks = sd.create_data_frame(gdf_parks)
sd_parks.to_view("parks")
sd_locations = sd.create_data_frame(gdf_locations)
sd_locations.to_view("locations")
sd_structures = sd.create_data_frame(gdf_structures)
sd_structures.to_view("structures")
```

```python
import pyarrow as pa

arrow_structures = gdf_structures.to_arrow()
arrow_parks = gdf_parks.to_arrow()
arrow_locations = gdf_locations.to_arrow()

con = duckdb.connect()
con.sql("""
INSTALL spatial;
LOAD spatial;
CALL register_geoarrow_extensions();
CREATE OR REPLACE TABLE parks AS SELECT * FROM arrow_parks;
CREATE OR REPLACE TABLE locations AS SELECT * FROM arrow_locations;
CREATE OR REPLACE TABLE structures AS SELECT * FROM arrow_structures;
""")
```

Native GeoDataFrame interoperability would be ideal, but Arrow is the next-best option and can enable zero-copy interchange. I do not believe the same is currently possible with SedonaDB because you must first create a Sedona dataframe.

As far as I can tell, SedonaDB has not adopted DuckDB's same strong emphasis on "friendlier SQL." I found that I could wrap most fields in double quotes, and it was mandatory to qualify every selected field with its table name. DuckDB has set the trend for Arrow and dataframe interoperability as well as friendlier SQL, so I am confident its spatial extension's functions will catch up. After all, DuckDB walked so SedonaDB can run.

Outside the narrow use case of strictly spatial queries, DuckDB remains my first choice because it is the jack of all analytical trades. Its friendlier, more flexible SQL lets you do more with less in most situations.

Overall, it is exciting to have two powerful analytical database engines with geospatial support. I hope they continue to compete to provide the friendliest and most powerful geospatial experience.

## Footnote

No large language models were used in the original writing of this article. Google Gemini was used to translate the code more quickly between the different methods, with necessary coaching and editing because it produced functional but not especially good SQL. SedonaDB was not yet well represented in its training data; one red flag was that Gemini did not know about the `ST_KNN` function. That reinforces the importance of remaining literate in the code an LLM might produce.

_Originally published on [LinkedIn](https://www.linkedin.com/pulse/exploration-geopandas-vs-sedonadb-duckdb-carter-hughes-unnee/) on February 8, 2026._
