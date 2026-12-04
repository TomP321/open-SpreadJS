import type { FC } from 'react';
import type { DesignerProp } from './Designer.tsx';
import { DesignerHost } from './DesignerHost.tsx';

// Mantiene il namespace per script tag indipendente dagli export npm.
// Il Designer standalone possiede il proprio runtime Ant Design; non includerne
// un secondo nel wrapper solo per leggere un context che non può essere condiviso.
export const Designer: FC<DesignerProp> = DesignerHost;
