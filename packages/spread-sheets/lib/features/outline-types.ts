/**
 * Row/column outlines (grouping). The trial stores per-axis entries with a
 * level, collapse flag and view-collapse flag, plus derived group runs that are
 * serialised as itemsData.
 *
 * Collapse state follows the trial: a group is the maximal run of entries whose
 * level is at least the group level, its rows carry `viewCollapsed`, and the
 * collapsed flag is stored on the entry directly after the run (created with
 * level -1 when that entry does not exist yet). `setCollapsed` additionally
 * marks the entry it is called on. `OutlineInfo` instances form a persistent
 * group tree (root -> level 0 groups -> nested groups) that is rebuilt lazily
 * after every mutation, so repeated `find` calls return the same object.
 */
export interface OutlineItem {
  level: number;
  collapsed: boolean;
  viewCollapsed: boolean;
  _summary?: boolean;
}

export interface GroupRun {
  index: number;
  count: number;
  info: { level: number; collapsed: boolean };
}
