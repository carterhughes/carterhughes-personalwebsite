---
title: "Simplifying Park Events and Programs in GIS"
description: "How Montgomery Parks is building a shared GIS foundation for event and program data, replacing disconnected spreadsheets with spatial data, tailored workflows, and a path toward department-wide analytics."
event: "Montgomery Parks Geography Week (Geo Week 2025)"
date: 2025-11-21
role: "Presenter"
org: "Montgomery Parks"
location: "Online"
tags: ["gis", "arcgis", "survey123", "park events", "park programs", "public sector", "montgomery parks", "power bi"]
draft: false
featured: false
links:
  - label: "Presentation recording"
    url: "https://www.youtube.com/watch?v=R5vXamtsRto&list=PLj-Xlz25w_yQQg5Wo_2WJlA-vydkIsmdr&index=2"
---

Hosted internally by **Montgomery Parks** for staff across **The Maryland-National Capital Park and Planning Commission (M-NCPPC)**, **Montgomery Parks Geography Week (Geo Week)** is an annual opportunity to share practical GIS applications, spatial workflows, and cross-departmental projects. On the final day of Geo Week 2025, I presented a project that had grown over several years: creating a shared GIS foundation for how Montgomery Parks captures, manages, and uses data about park events and programs. It was a journey beginning with Park Activation in 2023, expanding to Program Access and Nature Centers, and ultimately leading toward dashboards, plans for a RecTrac integration, and additional park programs introduced to GIS.

The challenge was bigger than moving spreadsheets into GIS. Event and program information was spread across many teams and sources, specifically spreadsheets and the RecTrac system. While **RecTrac** primarily supports program information & registration, it does not capture every event or many of the operational details teams needed, such as actual attendance or precise event locations. That fragmentation made department-wide questions difficult to answer and often required staff to assemble information manually from disparate teams. At the same time, many of those teams were collecting related information and collaborating on the same events. A common database in GIS offered a way to preserve those different workflows while making the resulting information usable together.

## Key takeaways

- **Build shared data once, then adapt it to different workflows.** The work began with Park Activation after discussions around the GIS Strategic Action Plan exposed the limitations of managing event information in a spreadsheet. Moving the data into GIS made it possible to locate events precisely, identify their relationship to Equity Focus Areas and management regions, share the information more broadly, and reuse the same data foundation for other teams.

- **Use GIS for more than mapping.** Working with GIS specialist Tiffany Wu, we developed Park Activation's shared event layer and an application that allowed staff to search and filter events, manage statuses such as active, canceled, and declined, examine geographic patterns, and generate current maps for operational use. At the time of the presentation, the system contained more than 218 Park Activation events.

- **Design interfaces around the work people actually perform.** Program Access added a very different need to the same underlying event and program data: tracking the accessibility services used to support those activities. Instead of forcing that information into another spreadsheet, the GIS workflow records services such as staff support, accessible shuttle carts, the Access on Wheels trailer, ASL interpreters, sensory retreat tents, and adaptive equipment. Smart forms conditionally expose only the fields relevant to each service rather than making staff navigate a large, generic form.

- **Standardize information without eliminating useful differences between programs.** The Nature Centers presented a smaller version of the department-wide problem: five centers maintained separate program data, requiring staff to recombine it whenever they needed cross-center reporting. Their Survey123 workflow consolidated that information into a common system while still capturing program-specific needs such as walk-in and drop-in participation, thematic tags, staffing, registration, program goals, and post-program reflections. At the time of the presentation, 461 programs from the current fiscal year had already been entered even though one nature center had not yet been fully onboarded.

- **Create a foundation for questions that individual spreadsheets cannot easily answer.** The next step was not simply another map. A shared dataset makes department-wide analysis possible, including questions such as whether engagement with residents 55+ is changing, how often programs reach capacity or are constrained by staffing, and how accessibility support services are distributed across different types of events. It can also improve operational coordination by identifying parks where upcoming programs may overlap with construction activity, giving project and construction staff an opportunity to coordinate before conflicts occur.

- **Connect GIS with enterprise systems rather than duplicating them.** RecTrac remains an important source for registration information, but it does not need to be the sole system for program data. The longer-term architecture is to bring RecTrac information into Montgomery Parks' Azure data environment and combine it with the richer operational and geographic information maintained through GIS. This can reduce manual re-entry while supporting analysis of participation, demographics, geographic reach, and potential gaps in service.

## What came next

The presentation captured the project at an important midpoint rather than its endpoint. The Geo Week session generated broader interest among Parks programmers, and the work continued expanding after the presentation.

One example was the **PACP Permits Team**, which subsequently joined Park Activation, Program Access, and the Nature Centers in the shared GIS system. I developed a permit-specific map editor and form, added fields for permitting and attendance needs, and migrated **211 third-party special events from 2025** into the database. This brought another previously separate source of event information into the same departmental foundation and created additional opportunities for teams to coordinate around events they jointly manage or support.

The RecTrac work also progressed from the early outreach described in this presentation into a formal needs assessment involving **more than 15 stakeholder assessments and 33 survey responses**. The findings reinforced the need for the integration: **92%** of respondents considered access to RecTrac data important or very important, while **82%** were interested in combining it with other Parks information such as GIS and asset data.

## Technologies

- ArcGIS Online
- ArcGIS Survey123
- Power BI
- Power Automate
- Azure Synapse
