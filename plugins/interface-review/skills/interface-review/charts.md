# Charts and numeric displays

Checks from Edward Tufte, *The Visual Display of Quantitative Information* (2nd edition), restated for interfaces. Page numbers are the book's. Apply them to each chart, sparkline, gauge and table of numbers in the interface, not to pictures of them. Report through the same findings and severities as the rest of the review.

Start with one question: what decision or comparison is this display for? If nobody can say, that is the finding.

## Integrity: pass or fail

A failure here misleads people, so it is usually Major when the number feeds a decision.

- **Proportion.** Marks are as big as their numbers. Areas and bubbles scale by area, not by width. When a chart looks exaggerated, work out the **lie factor**: the size of the effect as drawn, divided by its size in the data, both as percentage changes. Outside 0.95 to 1.05 it's a substantial distortion. (p. 57)
- **Labels.** Title, units, time range and source are on the chart, and notable events are marked where they happen. (p. 77)
- **One scale throughout.** Intervals, axes and styling stay constant, and a series keeps its colour from one view to the next, so every visible change is a change in the data. Side-by-side charts meant for comparison share a scale. (p. 77)
- **Comparable money.** Amounts across years are adjusted for inflation, or say they aren't. (p. 77)
- **No extra dimensions.** A single series isn't drawn as growing pictures, volumes or 3D shapes. Bubbles are for a further variable, beside the ones on the axes. (p. 77)
- **Context.** A figure comes with what it takes to judge it: the previous period, a target, the usual range. A lone "+12%" fails. (p. 77)

Three more of our own, for interfaces:

- **Baseline.** Bars start at zero. A line chart may start above it when its axis is clearly labelled.
- **Freshness.** Live or cached figures say when they were last updated.
- **Gaps.** Zero, missing, still loading and failed to load look different from one another, and a line drawn across a long gap doesn't pass for measured data.

## Clarity: judgement

Tufte qualifies his own rules with "within reason". Report these when they slow the reading, and say how.

- **Data first.** The data is the most prominent thing on the chart. (p. 92)
- **Data-ink.** Gridlines, borders, backgrounds, ticks and repeated labels each earn their place; those that stay are fainter than the data. Grids help when people read off values. (pp. 93–100, 112–116)
- **Chartjunk.** No patterns that shimmer, heavy grids, or decoration posing as data. (pp. 107–121)
- **Density.** The space matches the amount of data. A large chart of three numbers should be a small table. (p. 168)
- **Small multiples.** A tangle of overlapping series is often clearer as a row of small charts, same design and scale. (pp. 170–175)
- **Table or chart.** Tables suit exact values and small data sets; charts suit patterns. Rows are sorted by something meaningful, not alphabetically by default. (pp. 178–179)
- **Pie charts.** Tufte would never use one. In an interface, report a pie when people need to compare its slices, and suggest a sorted bar chart or table.
- **Direct labels.** Series are named beside their line or bar where there's room, so nobody has to match colours to a legend. Words are spelled out and run horizontally. (p. 183)
- **Colour vision.** Red against green never carries the difference alone. (p. 183, WCAG 1.4.1)

## In use

- Values shown on hover can also be reached by touch and by keyboard (WCAG 2.1.1), on the chart or in a table of the same data.
- The chart has a name saying what it shows, and a text alternative: a summary, or its data as a table. A table in another view counts when the chart points to it and it keeps the same selection. (WCAG 1.1.1)
- At narrow widths the chart is redrawn, not shrunk until its labels can't be read.
