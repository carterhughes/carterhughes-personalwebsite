---
title: "Centralizing Volunteer Meeting Reminders"
description: "How the Trail & Town Alliance replaced separate reminder scripts and volunteer lists with a Supabase-backed newsletter workflow."
date: 2026-09-16
role: "Data Services Director"
org: "Trail & Town Alliance"
links:
  - label: "Original LinkedIn post"
    url: "https://www.linkedin.com/posts/carterhughes_dataengineering-civictech-supabase-ugcPost-7505247988743622656-sgAv/"
  - label: "HF Trails"
    url: "/projects/20260401-hftrails-platform/"
tags: ["data engineering", "civic tech", "supabase", "postgresql", "volunteer management", "kit"]
draft: false
featured: false
notify: false
---

The heaviest administrative burdens are often recurring tasks that take only 15 minutes. For the [Trail & Town Alliance of Harpers Ferry & Bolivar](https://historicharpersferry.org/trail-town-alliance/), sending our monthly meeting reminders and maintaining the list of recipients had become exactly that kind of work.

Six months earlier, I wrote a Google Apps Script to automate the emails. It removed some of the immediate work, but the underlying system remained fragmented. One script dispatched emails, while another synchronized subscribers with a spreadsheet containing volunteer contacts from the Kit newsletter and other sources.

The setup worked, but it depended on a fragile spreadsheet and two separate scripts. Adding or correcting a recipient still required me to update recipients in two places, the Kit subscribers list and the spreadsheet.

## One signup, one source of contact data

I replaced that setup with a centralized PostgreSQL database in Supabase. Supabase is already becoming the operational backend for the Alliance, so this change also gives us a shared foundation for related workflows instead of another isolated tool.

The meeting reminder signup is now tied to the Alliance's Kit newsletter signup. Someone who wants a monthly morning reminder to attend meetings simply selects "Yes" in the [newsletter signup form](https://trail-town-alliance.kit.com/subscribe).

The workflow now has clear responsibilities:

- Kit applies a `TTA Meeting Reminder` tag to the subscriber.
- A nightly Supabase Edge Function reads the newsletter subscribers.
- A database trigger adds or updates eligible signups in the master volunteer table.
- A second Edge Function sends the monthly meeting reminders.

<picture>
  <source
    type="image/webp"
    srcset="/images/content/blog/20260916-centralizing-volunteer-meeting-reminders/tta-meeting-reminders-architecture-800.webp 800w, /images/content/blog/20260916-centralizing-volunteer-meeting-reminders/tta-meeting-reminders-architecture-1024.webp 1024w"
    sizes="(max-width: 760px) calc(100vw - 2rem), 48rem"
  />
  <img
    src="/images/content/blog/20260916-centralizing-volunteer-meeting-reminders/tta-meeting-reminders-architecture.jpg"
    alt="Architecture diagram showing Kit newsletter signups, a nightly Supabase Edge Function, PostgreSQL database triggers, and monthly meeting reminder emails."
    width="1024"
    height="572"
    loading="lazy"
  />
</picture>

When someone asks to be added directly to the meeting reminder list, I no longer update this information twice or at all if I point them to the website and let the same signup workflow handle the request.

## Reducing cognitive load

Retiring a spreadsheet and two disconnected scripts might look like a minor architectural update. The value is not that the system has more components or uses a more sophisticated database. It is that there is now one place to understand, maintain, and trust the volunteer contact data.

The immediate benefit is fewer manual updates. The larger benefit is lower cognitive load, particularly on myself. Volunteers and organizers should be able to spend their time maintaining trails and planning meetings, not managing lists or manually sending out simple reminder emails.

_Originally shared on [LinkedIn](https://www.linkedin.com/posts/carterhughes_dataengineering-civictech-supabase-ugcPost-7505247988743622656-sgAv/) on September 16, 2026._
