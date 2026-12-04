import { type JsonRecord } from '../serialization.ts';
import { GroupShape } from './shape-group.ts';
import { GroupFlagKeys, GroupPropKeys, groupPropDefaults } from './shape-group-flags.ts';
import { type GroupShapeState } from './shape-group-state.ts';

export function groupShapeToJSON(receiver: GroupShape): JsonRecord {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
    const box = state.box();
    const result: JsonRecord = {
      typeName: state.typeName, name: state.name(), x: box.x, y: box.y, width: box.width, height: box.height,
      shapeType: 3, // our group marker (the trial's grpSp entry carries its own shapeType 3 too)
    };
    for (const key of GroupFlagKeys) if (state.flags[key] !== undefined) result[key] = state.flags[key];
    for (const key of GroupPropKeys) {
      const value = state.props[key];
      if (value !== undefined && value !== groupPropDefaults[key]) result[key] = value;
    }
    result.children = state.members.map(item => item.toJSON());
    return result;
  }

export function groupShapeApplyGroupJSON(receiver: GroupShape, json: JsonRecord): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
    for (const key of GroupFlagKeys) if (json[key] !== undefined) state.flags[key] = json[key] as JsonRecord[string];
    for (const key of GroupPropKeys) if (typeof json[key] === 'boolean') state.props[key] = json[key] as boolean;
  }
