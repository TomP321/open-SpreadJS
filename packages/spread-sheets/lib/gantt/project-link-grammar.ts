/** Grammar of one predecessor/successor entry observed on the trial: a number, an optional
 * dependency type, and an optional `+`/`-` suffix. The suffix is accepted and discarded; the
 * trial never applies lag parsed from these strings. */
export const linkEntry = /^\s*([1-9][0-9]*)(FS|SS|FF|SF)?([+-][^,]*)?\s*$/i;
