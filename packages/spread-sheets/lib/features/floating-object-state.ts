import { type JsonRecord } from '../serialization.ts';
import { FloatingObject } from './floating-object.ts';

interface FloatingObjectMembers {
  props: JsonRecord;
  element?: HTMLElement;
  contentElement?: HTMLElement | SVGElement;
  origin?: ReturnType<FloatingObject['_anchors']>;
  anchors(): ReturnType<FloatingObject['_anchors']>;
}

export type FloatingObjectState = Omit<FloatingObject, never> &
  FloatingObjectMembers;
