// Minimal cross-tab messaging, so a change in one browser tab can update another
// tab of the same site without a page reload.
//
// Why hand-rolled: the project has no existing multi-tab primitive (no
// BroadcastChannel, no `storage` listener anywhere). This wraps the two native
// mechanisms behind one API so callers do not care which is available:
//
//   1. `BroadcastChannel` — same-origin tabs of the same browser, no size limit,
//      no serialisation surprises. Preferred.
//   2. `localStorage` `storage` events — a fallback for environments without
//      BroadcastChannel. The `storage` event only fires in OTHER tabs, which is
//      exactly the cross-tab semantics we want.
//
// Everything is same-browser only; nothing here crosses devices. Callers must
// therefore treat a message as an optimisation, never as the source of truth.
//
// Implementation is split (constants / subscribe / publish); this file stays the
// stable entry point every importer already resolves.
export { subscribeToChannel } from './crossTabSubscribe.js'
export { publishToChannel } from './crossTabPublish.js'
