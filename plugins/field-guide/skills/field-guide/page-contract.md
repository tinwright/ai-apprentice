# Page contract

What every field guide page holds. The `check_page` tool checks the parts marked ✓.

## Sections, in order

Each is a `<section id="…">` with that id. ✓ Required ones must be there, and ✓ every section present must be in this order. The others appear when the sources support them; leave a section out rather than fill it with guesses.

| id | Section | Required |
|---|---|---|
| `short-version` | **The short version**: three to five sentences a newcomer can repeat. | yes |
| `names` | **Names**, when project names, code names and product names collide. | |
| `anatomy` | **Anatomy**: interactive diagram of the parts, each part a hover term. | yes |
| `trace` | **One change, end to end**: a single request, job or change traced step by step, local words beside the field's words. | yes |
| `terms` | **Term mapping**: table of our word → the field's word → where it lives (file path). | yes |
| `retire` | **Words to retire**, with replacements. | |
| `history` | **How it got here**: a timeline of eras and the decisions between them, with dates, people and links to commits, PRs and ADRs. | yes |
| `gaps` | **Gaps this vocabulary exposes.** | |
| `roadmap` | **Where it's going**: phases with status and date, and the decisions still open. | |
| `motion` | **Motion diagrams**: the trace's request or change moving through the parts today, animated (processes, queues, data in flight), resting in a readable frame when motion is reduced. Add an "after the roadmap" view only when the roadmap changes the flow; otherwise say it doesn't. | yes |
| `maturity` | **Compared to others**: this subject (today, after the roadmap) against comparable systems, with the criteria that would move each rating. | |
| `start-here` | **Start here**: files to read first, commands to build, test and run it, where to ask. | yes |
| `glossary` | **Glossary**: every term on the page, filterable, built from the same data as the hover cards. | yes |
| `changelog` | **Changelog**: one line per refresh (date, what changed, sources), newest first. | yes |

Show `lastRefreshed` visibly in the page header.

## Hover terms

- Wrap each vocabulary term in prose as `<span class="v" data-term="<slug>">…</span>`; table rows and diagram parts that stand for a term carry `data-term` too.
- One `<script type="application/json" id="guide-glossary">` block, `{ "<slug>": { "term", "definition", "source", "ourUsage", "local" } }`, drives both the hover cards and the glossary section. The page's script reads it with `JSON.parse(document.getElementById('guide-glossary').textContent)`. Hover, focus or tap shows the card; every occurrence of the same slug lights up together.
- ✓ Every `data-term` slug has an entry, and every entry is used in at least one `data-term` in the page's HTML (not only in script-built markup).
- ✓ Every entry has a `term` and a `definition`, and either a `source` URL (terms from the vocabulary) or `"local": true` (the team's own jargon). `ourUsage` says what the term is here, with a file path.

## Meta block

The subject's profile and its refresh state, read by the next Refresh. Each lane has its own **watermark**, the point it has been checked through; a skipped lane keeps its old one, so the next run picks up what it missed.

```html
<script type="application/json" id="guide-meta">
{
  "subject": "Checkout service",
  "description": "Takes a cart to a paid order: pricing, payment, fulfilment hand-off.",
  "vocabulary": "Domain-driven design",
  "vocabularySources": ["https://martinfowler.com/bliki/DomainDrivenDesign.html"],
  "repos": ["owner/checkout", "owner/web"],
  "team": { "wiki": ["Checkout space"], "tracker": ["CHK"], "chat": ["#checkout"] },
  "searchTerms": ["checkout", "order pipeline"],
  "comparables": ["Shopify checkout", "Saleor"],
  "lastRefreshed": "2026-11-30T09:00:00Z",
  "watermarks": {
    "code": { "owner/checkout": "<sha>", "owner/web": "<sha>" },
    "team": "2026-11-30T09:00:00Z",
    "web": "2026-11-30T09:00:00Z"
  },
  "sources": ["<wiki page url>", "<ticket key>", "<chat permalink>"]
}
</script>
```

✓ `subject`, `vocabulary`, `lastRefreshed` (an ISO date), a non-empty `repos`, a `sources` list, and a `watermarks.code` commit for every repo. `code` covers both the code and history lanes. `lastRefreshed` is when the run that last published started.
