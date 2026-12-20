---
name: draft-website-content
description: Draft or revise Carter Hughes's personal website content as Astro Markdown or MDX. Use when creating blog posts, project summaries, presentations, page copy, descriptions, titles, tags, or external link metadata for src/content.
---

# Draft Carter Hughes website content

Use this skill to turn notes, drafts, transcripts, project descriptions, or source material into
content that fits this personal website and Carter's established voice. It is portable: when
working outside this repository, ask the user to provide the schema or representative content
files when they are not available.

## Before drafting

1. Read the repository content configuration and representative entries.
   - `src/content.config.ts` defines the accepted schemas.
   - Scan recent entries in `src/content/blog/`, `src/content/projects/`, and
     `src/content/presentations/`.
   - When writing a collection entry, read at least two entries from that collection and the
     newest three entries across the site.
2. Confirm the collection and objective:
   - `blog`: a written exploration, announcement, case study, or technical recap
   - `projects`: a sustained piece of work with purpose, architecture, lessons, or outcomes
   - `presentations`: a concise recap of a talk or presentation
   - page copy or newsletter copy: only when explicitly requested
3. Confirm missing facts. Never invent dates, metrics, organizations, roles, technology choices,
   collaborators, outcomes, links, or citations. Use `[NEEDS SOURCE: ...]` for an unresolved fact
   that blocks a complete draft.
4. Preserve stable entry IDs. For a new entry, recommend a filename in
   `YYYYMMDD-descriptive-slug.md` or `YYYYMMDD-descriptive-slug.mdx` format. Do not rename an
   existing entry.

## Schemas

Use YAML frontmatter in the exact Astro content shape below.

### Shared fields

```yaml
---
title: "Concise, specific title"
description: "One- or two-sentence summary for cards and metadata."
date: YYYY-MM-DD
role: "Author"
org: "Organization"
links:
  - label: "Display label"
    url: "https://example.com/"
tags: ["tag", "tag"]
draft: false
featured: false
notify: false
---
```

Shared defaults are:

- `links: []`
- `tags: []`
- `draft: false`
- `featured: false`
- `notify: false`

Use only field names accepted by `src/content.config.ts`. In particular, use `links` rather than
`liveUrl`, `repoUrl`, `slidesUrl`, `videoUrl`, or `pubDate`.

### Blog

Use:

- shared fields
- optional `updatedDate: YYYY-MM-DD`

Blog posts may use Markdown or MDX. Keep code fences, headings, lists, and links clear and useful.
They often explain a real technical question, show evidence or comparison, and close with the
practical decision or lesson.

### Projects

Use:

- shared fields
- optional `coverImage` with an image path that Astro's `image()` schema can resolve

Project posts should state the opportunity or problem, explain the work and architecture, describe
the operating workflow, and end with what was learned. Keep implementation detail concrete enough
to be credible.

### Presentations

Use:

- shared fields
- required `event: "Event name"`
- required `location: "City, State"`, or `"Online"`

Presentation recaps should foreground the talk's topic, audience, key takeaways, and related
resources.

### Resume

Do not draft resume entries unless explicitly asked to edit the resume collection. Resume
frontmatter has separate fields and is not a reusable extension of the shared schema:

```yaml
---
name: "Carter Hughes"
title: "Job title"
location: "Location"
email: "email@example.com"
website: "https://carterhughes.dev/"
linkedin: "https://www.linkedin.com/in/..."
github: "https://github.com/..."
---
```

## Voice

Write in Carter's established first-person professional voice:

- specific, grounded, and technically credible
- direct and confident without sounding promotional
- curious and reflective, especially when a result surprises the author
- clear about context, constraints, decisions, tradeoffs, and lessons
- practical about public-sector and community use
- comfortable connecting GIS, data engineering, public land management, and volunteer stewardship
- unafraid to state a reasoned preference when evidence supports it
- candid about uncertainty or limits rather than filling gaps with hype

Prefer:

- "I had been..." or "At Montgomery Parks..." over generic motivational openings
- concrete datasets, systems, workflows, teams, and volumes
- short-to-medium paragraphs with clear transitions
- sections that answer "What was the problem?", "What did we build or learn?", and
  "What comes next?"
- explicit takeaways as a bulleted list when summarizing a talk or project
- restrained Markdown emphasis; use bold for names or a genuinely important distinction

Avoid:

- corporate or AI-generated filler such as "leveraging synergies," "unlock value," or
  "revolutionary"
- breathless superlatives and unsupported claims
- vague phrases such as "cutting-edge," "robust," or "best-in-class"
- manufactured urgency or artificial controversy
- overexplaining familiar concepts to readers of a professional audience
- changing a technical term or org name for stylistic variety
- inventing a personal anecdote, citation, result, or lesson

## Drafting workflow

1. Extract a working brief:
   - source material
   - intended collection
   - audience
   - main question or problem
   - evidence and metrics
   - technologies or organizations
   - external resources
   - desired length and draft state
2. Compare the proposed framing with nearby published entries in the same collection.
3. Build a short outline before producing a long draft.
4. Draft the frontmatter and body in one complete file.
5. Use links for named people and organizations when reliable URLs are provided or already present
   in the repository. Do not invent URLs.
6. Verify every factual claim against the supplied material or repository content.
7. Read the draft once for repetition and once for technical accuracy.
8. Return the complete Markdown or MDX file in a fenced code block unless the user asks for
   direct repository edits.

For revision requests, preserve existing facts and structure unless the user explicitly asks to
change them. Mark uncertain edits rather than silently rewriting a claim.

## Images

Store authored content images by collection and entry ID:

```text
public/images/content/<collection>/<entry-id>/<descriptive-name>.<format>
```

For a blog post, use:

```text
public/images/content/blog/20260916-centralizing-volunteer-meeting-reminders/
  tta-meeting-reminders-architecture.jpg
  tta-meeting-reminders-architecture-800.webp
  tta-meeting-reminders-architecture-1024.webp
```

Keep these conventions:

- Preserve the entry ID as the folder name.
- Use descriptive, lowercase, hyphenated filenames.
- Keep an original or fallback image and generated WebP variants in the same entry folder.
- Use the existing `tools/optimize-site-images.mjs` pipeline for WebP generation rather than
  generating ad hoc derivatives in the content file.
- Add each content-image source and outputs to `tools/optimize-site-images.mjs` before running
  `npm run images:optimize`.
- Embed images with a `<picture>` element, a WebP `<source>` with `srcset` widths, and an
  accessible fallback `<img>`.
- Set meaningful `alt` text, explicit `width` and `height`, a stable layout size, and `loading`
  appropriate to placement. Lazy-load below-the-fold images.
- Match `sizes` to the rendered image width; do not add an image that only has a remote or
  platform-hosted URL when the source can be downloaded and hosted locally.
- Credit or source proprietary or third-party imagery according to the source's terms. Never
  infer reuse permission from the fact that a page displays an image.

## Collection structures

### Blog post

Use a natural narrative:

1. Curiosity or operational need
2. Context and why an existing approach fell short
3. Evidence, implementation, or code comparison
4. Results and observed differences
5. Tradeoffs and practical recommendation
6. Next step or unresolved question
7. A source or LinkedIn footnote only when supplied or already established

### Project

Use headings such as:

- `## The opportunity`
- `## <Feature or workflow name>`
- `## Architecture`
- `## The broader platform`
- `## What I learned`

Adapt these headings to the project; do not add them mechanically.

### Presentation

Use:

1. One opening paragraph connecting the event, organization, topic, and core message
2. `## Key takeaways`
3. Bulleted, specific takeaways
4. Optional `## What came next`
5. Optional `## Technologies`

## Quality checklist

Before returning a draft, verify:

- Frontmatter fields match `src/content.config.ts`.
- The entry uses `links`, not alternate external-link field names.
- The date and filename use the agreed publication or presentation date.
- `draft`, `featured`, and `notify` are explicit booleans.
- `event` and `location` are present for presentations.
- Blog `updatedDate` is used only when it is true and relevant.
- Tags are concise, consistent with nearby entries, and array values are strings.
- Internal claims are supported by source material.
- External links are valid and supplied, or clearly omitted.
- Code examples are technically plausible and not presented as verified if they were not run.
- Headings follow the existing content hierarchy.
- The draft would make sense to both a GIS/data-engineering audience and a technically literate
  general reader.
- No fabricated fact, quote, metric, outcome, first-person memory, or live resource has been added.
