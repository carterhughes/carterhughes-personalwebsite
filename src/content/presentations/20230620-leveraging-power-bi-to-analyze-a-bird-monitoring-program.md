---
title: "Leveraging Power BI to Analyze a Bird Monitoring Program"
description: "How Power BI turns recurring bird monitoring observations from trained volunteers and acoustic units into interactive habitat, species, and ecological metrics for Montgomery Parks."
event: "Power BI for Government: Community of Practice (#9)"
date: 2023-06-20
role: "Presenter"
org: "Montgomery Parks"
location: "Online"
tags: ["power bi", "bird monitoring", "arcgis online", "public sector", "montgomery parks"]
draft: false
featured: true
notify: true
links:
  - label: "Presentation recording"
    url: "https://youtu.be/-MILM8AO4Dc?si=8LSAnasDoi7B25rH"
---

Hosted by Warren Dean of **DataTaleAU**, the **Power BI for Government: Community of Practice** brings public-sector practitioners together to share real-world user stories, Power BI tips and techniques, and platform updates across government agencies. Having watched many prior sessions, I found strong alignment with U.S. local government because core analytics challenges and fundamentals carry over. It was unique presenting on behalf of my work with Montgomery Parks (serving Montgomery County, Maryland) at **10:00 PM EDT** for a **12:00 PM AEST** session in Australia and still receiving strong engagement, highlighting how valuable cross-continental knowledge sharing can be.

In my presentation **Leveraging Power BI to Analyze a Bird Monitoring Program**, I walked through how Montgomery Parks evolved a bird monitoring dashboard over two-plus years with natural resources staff. Natural resources staff trained volunteer birders to log bird observations in Google Sheets and deployed acoustic monitoring units at sites needing additional coverage. After the program's season concludes, a Python script syncs the data to an ArcGIS Online hosted feature layer, which also helps serve a public site-finder map. Inside Power BI, staff could explore habitat classifications (`F` for forested, `O` for open, and `B` for both), cross-reference expected habitat guilds against observed habitats, filter across a 50+ dimension species lookup table using a dedicated filter page with synced slicers and field parameters, and calculate ecological metrics dynamically—saving staff weeks of manual spreadsheet calculations.

## Key takeaways

- **Meet volunteers where they are:** Keep field entry accessible to volunteers in familiar tools like Google Sheets backed by an ArcGIS Online site map, while automating ingestion into a formal structured data model afterwards.
- **Model multi-source observation grains cleanly:** Separate visual counts (`Fact Observations`) from presence-only acoustic recordings (`Fact Heard`, which lacks individual counts) as distinct `Fact` tables and deduplicate distinct species across both via `UNION` and grouping for unified species counts.
- **Use field parameters and synced slicers for rich dimensions:** Let staff and volunteers slice across a 50+ dimension species lookup table, inspect habitat guild citations and switch dimensions dynamically without cluttering every visual.
- **Translate ecological formulas into dynamic DAX:** Implement metrics such as Margalef's index and Simpson-style diversity expressions using iterators (`SUMX`) and row/filter context so staff can filter dynamically instead of recalculating hundreds of site-by-park tables in Excel.
- **Optimize for the business case and sample size:** With tens of thousands of records, prioritize clear workflows and responsible interpretation over premature optimization

## Technologies

- ArcGIS Online
- Power BI
- Python
