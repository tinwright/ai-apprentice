# Interface Review

🇫🇷 [Français](README.fr.md) · 🇪🇸 [Español](README.es.md)

A design critic for your interface: Claude uses it the way its users would, checks it against Nielsen, GOV.UK, Dieter Rams, WCAG and Tufte, and reports what gets in their way, with evidence and a fix for each problem.

## Install

In Claude Code, add the tinwright marketplace once, then install the plugin:

```text
/plugin marketplace add tinwright/ai-apprentice
/plugin install interface-review@tinwright
```

## How to use it

Type `/interface-review` followed by what to review, for example
`/interface-review http://localhost:3000, people booking a table on their phone`. If
`/interface-review` isn't in the list, type `/interface-review:interface-review`.

It works best on a running app or site that Claude can open in a browser. Screenshots work too, with
fewer checks. Claude then:

- works out who the interface is for and the few things they come to do;
- does those tasks itself, including the empty, loading, error, narrow-screen and keyboard-only
  versions;
- checks what it saw, with extra checks for charts and tables of numbers;
- tries to disprove each problem before reporting it.

You get a short verdict, the problems ranked by how much they get in the way, each with where it is,
what Claude saw, the principle behind it and the smallest fix, then what to keep and what it couldn't
check.

It only looks: it doesn't change your code, and on a live site it stops before anything that sends,
buys, publishes or deletes. It isn't a full accessibility audit, and it doesn't replace watching real
people use your interface.

## Where the checks come from

- [Nielsen's 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- [The UK Government Design Principles](https://www.gov.uk/guidance/government-design-principles)
- [Dieter Rams' ten principles for good design](https://www.vitsoe.com/gb/about/good-design)
- [The Sustainable Web Manifesto](https://www.sustainablewebmanifesto.com)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), levels A and AA
- Edward Tufte's *The Visual Display of Quantitative Information*, for charts

The checks are restated in our own words. None of these authors or organizations is involved in this
plugin.

## Feedback

Found a bug or have an idea? [Open an issue](https://github.com/tinwright/ai-apprentice/issues/new/choose).
