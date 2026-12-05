// GC.Spread.Sheets.Collaboration — offline model semantics (TASK 44 item 4).
// Contract: core d.ts `Collaboration` namespace (Collaboration class with the
// 13 declared members, BrowsingMode/OpType/PermissionTypes enums).
// WHY CONTRACT-DERIVED (docs/STATUS.md): the official CORE runtime does not
// expose this namespace at all — probe `coll:ns` shows `GC.Spread.Sheets.
// Collaboration` is `undefined` in the trial page, and `wb.collaboration`
// throws nothing because the property does not exist (`coll:wb`: 'no-ns').
// The real collaboration engine ships in the `@mescius/spread-sheets-
// collaboration` add-on, which is not installed in apps/compare (installing
// new packages is not allowed in this task), so no black-box values exist for
// any member. The implementation below provides the offline-workable model:
// user/permission/presence storage, local batch-op capture (the documented
// startBatchOp/setValue/endBatchOp example), symmetric applyChangeSet for the
// captured op shape, JSON snapshot round-trip, and collaboration-type
// registration. Server-side pieces that cannot work offline (OT transforms
// against a remote history, presence broadcasting, permission ENFORCEMENT of
// remote clients) stay partial and are recorded in docs/STATUS.md.

export { Collaboration } from './collaboration-model.ts';
export type {
  CollaborationPermission,
  CollaborationPresence,
  CollaborationUser,
  ChangeSetOp,
  ChangeSet,
  CollaborationType,
} from './collaboration-types.ts';
