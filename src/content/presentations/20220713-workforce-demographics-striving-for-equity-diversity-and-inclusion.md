---
title: "Workforce Demographics: Striving for Equity, Diversity, and Inclusion"
description: "How Montgomery Parks combined workforce demographics, GIS, and automated data pipelines to explore equity, representation, and the geography of its workforce."
event: "Esri User Conference"
date: 2022-07-13
role: "Co-presenter"
org: "Montgomery Parks"
location: "San Diego, California"
tags: ["equity", "diversity", "gis", "arcgis online", "arcgis api for python", "python", "pandas", "dashboards", "data engineering", "public sector", "montgomery parks"]
draft: false
featured: false
links:
  - label: "Presentation slides"
    url: "https://docs.google.com/presentation/d/1F5nqpr0ILdlIM0c1ntFcEc0vi5Rxs2am/edit?usp=sharing&ouid=100919643098179983960&rtpof=true&sd=true"
---

At the 2022 Esri User Conference, Keegan Clifford and Carter Hughes shared how Montgomery Parks used GIS and automated data processing to make workforce demographics more understandable, actionable, and spatial.

Montgomery Parks used demographic and staffing data to examine representation by attributes such as ethnic origin, gender, age, years of service, job category, division, grade, and work location. The team connected the current workforce profile with the communities Montgomery Parks serves and explored where staff lived, where they worked, and the straight-line distance between those locations. The resulting dashboard combined summary views with a geographic perspective to support questions about recruiting, workplace representation, and organizational equity.

The analysis highlighted broad patterns across age, tenure, and facilities. Staff in younger age groups and earlier years of service showed greater demographic diversity than some more established parts of the organization. Facility location also mattered, with representation varying across urban and more rural parts of the park system. These aggregate findings helped frame conversations and identify where deeper analysis could be useful without exposing individual employee records.

## Data pipeline

The technical workflow used an object-oriented Python and pandas process to extract workforce snapshots and geographic reference data, transform pivot tables and coordinate-based features, and load refreshed datasets into ArcGIS hosted feature services.

The pipeline generated several complementary analytical products:

- Workplace summaries organized by facility, division, and demographic attributes.
- Residential patterns aggregated at ZIP-code level.
- Origin-to-destination lines connecting staff home geography with work locations.
- Distance calculations for commute analysis.
- Incremental and full-refresh loading processes for ArcGIS Online.

Separating extraction, transformation, and loading into reusable components made the analysis easier to maintain and repeat as source data changed. The presentation emphasized that the data engineering was only one part of the work; careful aggregation, clear interpretation, and an established purpose were equally important when working with sensitive workforce information.

## Key takeaways

- Combine demographic attributes with geography to reveal patterns that tabular summaries alone can miss.
- Aggregate sensitive workforce data before publishing or visualizing results.
- Compare representation across age, tenure, job, organizational unit, and facility dimensions.
- Build repeatable ETL processes when recurring analysis depends on changing source data.
- Use the results to guide questions and organizational follow-up, not to make assumptions about individuals.

## Technologies

- ArcGIS Online
- ArcGIS Dashboards
- ArcGIS API for Python
- Python
- pandas
