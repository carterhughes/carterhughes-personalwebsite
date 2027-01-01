---
title: "Returning Trail Data to Volunteers"
description: "How the Trail & Town Alliance is replacing rigid volunteer reporting with authenticated tools that let volunteers maintain their own hours and trail issues."
date: 2026-08-28
role: "Data Services Director"
org: "Trail & Town Alliance"
links:
  - label: "Original LinkedIn post"
    url: "https://www.linkedin.com/posts/carterhughes_hftrails-volunteers-gis-ugcPost-7498802438448095232-ZN9H/"
  - label: "HF Trails"
    url: "/projects/20260401-hftrails-platform/"
tags: ["gis", "volunteer stewardship", "astro", "supabase", "arcgis maps sdk"]
draft: false
featured: false
notify: false
---

The fastest way to frustrate a volunteer is to make logging their work harder than the trail work itself.

At the [Trail & Town Alliance of Harpers Ferry & Bolivar](https://historicharpersferry.org/trail-town-alliance/) when I took over trail maintenance coordination in 2026, our first trail-maintenance workflow relied on a map hosted on a static site and Google Forms. It was functional, but it was not easy to maintain.

When a volunteer misspelled a name, updated a trail issue, or mapped a location poorly because of a bad mobile connection, the correction could not stay with the volunteer. They had to email me so I could fix it in the backend. I wanted to build tools that supported the volunteers. Instead, I had created a process that depended on my spare time.

## Returning ownership to volunteers

I rebuilt the system around three tools:

- [Astro](https://astro.build/) for fast static content and a lightweight interface
- [Supabase](https://supabase.com/) for authentication and application data
- [ArcGIS Maps SDK for JavaScript](https://developers.arcgis.com/javascript/latest/) for mapping

Volunteers now sign in with their email or Google account. That last option matters because the Alliance already uses Google products for much of its coordination such as email or Google Drive.

Authenticated access lets volunteers see their historical contributions, edit their own hours, and update trail issues reported directly. Volunteers can correct their records instead of asking for a correction to me, or at least this streamlines it for me when volunteers do need my assistance. The platform does not remove the need for trail leadership or oversight, but it reduces avoidable friction for both volunteers and organizers.

<div style="position: relative; aspect-ratio: 16 / 9; width: 100%;">
  <iframe
    src="https://www.youtube-nocookie.com/embed/HG1KnlkiLO4"
    title="HF Trails Auth & Map Demo"
    loading="lazy"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    allowfullscreen
    style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0;"
  ></iframe>
</div>

<p><a href="https://www.youtube.com/watch?v=HG1KnlkiLO4" target="_blank" rel="noopener noreferrer">Watch the HF Trails authentication and map demonstration on YouTube</a></p>

## Building tools that get out of the way

Community organizations do not need custom technology for its own sake. The useful test is whether the tool reduces work and gives the people doing the work a reliable way to act.

That is the goal for the tools I am building with [HF Trails](/projects/20260401-hftrails-platform/). The first version as a rought static site was creating the means to enter data but not maintain it, except on my part. The update is made that data maintainable by the people who collect and use it too.

_Originally shared on [LinkedIn](https://www.linkedin.com/posts/carterhughes_hftrails-volunteers-gis-ugcPost-7498802438448095232-ZN9H/) on August 28, 2026._
