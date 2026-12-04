import { type Workbook } from '../workbook.ts';
import { StatusItem } from './status-item.ts';
import { StatusBar } from './status-bar.ts';

interface StatusBarMembers {
  items: StatusItem[];
  workbook?: Workbook;
  view: HTMLElement;
  mode: 'Ready' | 'Enter' | 'Edit';
}

export type StatusBarState = Omit<StatusBar, never> & StatusBarMembers;
