import type { FC } from 'react';
import type { DesignerProp } from './Designer.tsx';
import { DesignerHost } from './DesignerHost.tsx';

// Preserve the script-tag namespace independently of the npm exports.
// Its standalone Designer owns its Ant Design runtime; do not bundle a second
// one into the wrapper just to read a context that cannot be shared.
export const Designer: FC<DesignerProp> = DesignerHost;
