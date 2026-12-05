/**
 * Shim di build per il solo bundle script tag (IIFE/UMD): mappa
 * react/jsx-runtime sul globale window.React della pagina (la build UMD
 * React non ha un modulo runtime separato: jsx/jsxs delegano a React.createElement).
 */
var root;
if (typeof globalThis !== 'undefined') root = globalThis;
else if (typeof window !== 'undefined') root = window;
else root = {};
if (!root.React)
  throw new Error(
    'Sheetsmith Designer React UMD: the page must load the React UMD build (window.React) before this script.',
  );
function runtimeJsx(type, props, key) {
  var children = props.children;
  var rest = {};
  for (var name in props) if (name !== 'children') rest[name] = props[name];
  if (key !== undefined && key !== null) rest.key = String(key);
  if (children === undefined) return root.React.createElement(type, rest);
  if (Array.isArray(children))
    return root.React.createElement.apply(null, [type, rest].concat(children));
  return root.React.createElement(type, rest, children);
}
exports.Fragment = root.React.Fragment;
exports.jsx = runtimeJsx;
exports.jsxs = runtimeJsx;
