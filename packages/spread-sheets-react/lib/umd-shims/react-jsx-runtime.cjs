/**
 * Build-time shim for the script-tag (IIFE/UMD) bundle only: maps
 * `react/jsx-runtime` (emitted when TypeScript compiles with the automatic
 * JSX runtime) onto the page's `window.React` global. The React UMD build has
 * no separate runtime module, so `jsx`/`jsxs` delegate to `React.createElement`
 * with the children the automatic transform passed inside `props`.
 */
var root;
if (typeof globalThis !== 'undefined') root = globalThis;
else if (typeof window !== 'undefined') root = window;
else root = {};
if (!root.React) throw new Error('OpenSheets React UMD: the page must load the React UMD build (window.React) before this script.');
function runtimeJsx(type, props, key) {
  var children = props.children;
  var rest = {};
  for (var name in props) if (name !== 'children') rest[name] = props[name];
  if (key !== undefined && key !== null) rest.key = String(key);
  if (children === undefined) return root.React.createElement(type, rest);
  if (Array.isArray(children)) return root.React.createElement.apply(null, [type, rest].concat(children));
  return root.React.createElement(type, rest, children);
}
exports.Fragment = root.React.Fragment;
exports.jsx = runtimeJsx;
exports.jsxs = runtimeJsx;
