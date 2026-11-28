---
title: "Montgomery Parks Automates Data Integration with ArcGIS Data Pipelines"
description: "How a small public-sector data analytics team automated park-layer enrichment with Azure and ArcGIS Data Pipelines."
event: "Esri User Conference"
date: 2026-07-14
location: "San Diego, California"
tags: ["featured", "azure", "gis", "arcgis", "arcgis data pipelines", "data engineering", "public sector", "montgomery parks"]
links:
  - label: "Presentation slides"
    url: "https://docs.google.com/presentation/d/1B3W0lqd8k3kIKgfSIyjDV5FJd1rGMWWj/edit?usp=sharing&ouid=100919643098179983960&rtpof=true&sd=true"
  - label: "Park Units layer"
    url: "https://mcplanning.maps.arcgis.com/home/item.html?id=2c3ae81e2c494d1f8c40f8e7a57c553f"
  - label: "Esri case study"
    url: "https://www.esri.com/en-us/lg/product/stories/montgomery-county-parks-department-case-study"
  - label: "LinkedIn recap"
    url: "https://www.linkedin.com/feed/update/urn:li:ugcPost:7483145482710618112/"
---

At the 2026 Esri User Conference, I shared how Montgomery Parks automated the integration and enrichment of its Park Units layer with Microsoft Azure and ArcGIS Data Pipelines, turning repeated manual analysis into reliable, scheduled updates for ArcGIS Online.

The [Park Units layer](https://mcplanning.maps.arcgis.com/home/item.html?id=2c3ae81e2c494d1f8c40f8e7a57c553f) is foundational to the department: it appears in 206 web maps and contributes attributes used for operational analysis, reporting, equity review, grant applications, and park planning. The presentation covered the technical patterns used to combine spatial and tabular datasets, including Azure Function Apps, GeoPandas, serverless SQL, and ArcGIS Data Pipelines.

## Key takeaways

- Centralize and standardize source data before enriching GIS layers.
- Use external data engineering tools where they add value, while keeping ArcGIS Online as the familiar delivery platform for staff.
- Start with no-code or low-code ArcGIS Data Pipelines when the workflow fits, then add custom services as scale and complexity require.
- Automate only after clarifying data ownership, quality expectations, schedules, and downstream consumers.
- Design reusable data pipelines so small teams can spend less time repeating analysis and more time improving maps, applications, and decisions.

[View the presentation slides](https://docs.google.com/presentation/d/1B3W0lqd8k3kIKgfSIyjDV5FJd1rGMWWj/edit?usp=sharing&ouid=100919643098179983960&rtpof=true&sd=true)

[Read the Montgomery Parks case study on Esri's website.](https://www.esri.com/en-us/lg/product/stories/montgomery-county-parks-department-case-study)

[View the LinkedIn recap of the presentation.](https://www.linkedin.com/feed/update/urn:li:ugcPost:7483145482710618112/)
