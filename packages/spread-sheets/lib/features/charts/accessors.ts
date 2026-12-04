/**
 * Conversions between the public option objects (`title()`, `legend()`,
 * `axes()`, `chartArea()`, `plotArea()`, `dataLabels()`) and the canonical
 * chartSpace JSON. Default getter objects were measured from the trial.
 */
export { autoTitleText, getTitle, setTitle } from './accessors-title.ts';
export { getLegend, setLegend } from './accessors-legend.ts';
export { getAxes } from './accessors-axes-get.ts';
export { setAxes } from './accessors-axes-set.ts';
