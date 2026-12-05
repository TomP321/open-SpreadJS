import {
  serializeValue,
  deserializeValue,
  JsonRecord,
} from './serialization.ts';
import { COMMENT_DEFAULTS } from './comment-defaults.ts';
import type { CommentState } from './comment-model-state.ts';

export const commentJsonMethods = {
  toJSON(): JsonRecord {
    const result: JsonRecord = {
      rowIndex: this.row,
      colIndex: this.col,
      text: this.content,
    };
    // Trial key order (probe f40ct4-comment-padding): the padding sits between the text and the state.
    if (this.props.padding !== undefined)
      result.padding = serializeValue(this.props.padding);
    result.commentState = Number(
      this.props.commentState ?? COMMENT_DEFAULTS.commentState,
    );
    result.zIndex = Number(this.props.zIndex ?? COMMENT_DEFAULTS.zIndex);
    for (const [key, value] of Object.entries(this.props)) {
      if (key === 'zIndex' || key === 'commentState' || key === 'padding')
        continue;
      if (key === 'dynamicMove' || key === 'dynamicSize' || key === 'fontSize')
        continue;
      if (
        value === COMMENT_DEFAULTS[key] &&
        key !== 'width' &&
        !this.explicit.has(key)
      )
        continue;
      result[key] = serializeValue(value);
    }
    if (this.locationSet) result.location = { ...this.locationValue };
    return result;
  },
  fromJSON(data: JsonRecord): void {
    this.row = Number(data.rowIndex ?? 0);
    this.col = Number(data.colIndex ?? 0);
    this.content = String(data.text ?? '');
    this.props = {};
    this.explicit.clear();
    for (const [key, value] of Object.entries(data)) {
      if (['text', 'rowIndex', 'colIndex', 'location'].includes(key)) continue;
      this.props[key] = deserializeValue(value);
      this.explicit.add(key);
    }
    if (data.location) {
      // The open JSON payload carries a nested location; coordinates are coerced below.
      const location = data.location as JsonRecord;
      this.locationValue = {
        x: Number(location.x ?? 9),
        y: Number(location.y ?? -18),
      };
      this.locationSet = true;
    }
  },
  /** Comments created/edited through the UI (or with explicit styling) also serialize into `c`. */
  _materialize(): void {
    this.materialized = true;
  },
  _isMaterialized(): boolean {
    return (
      this.explicit.has('width') ||
      this.explicit.has('height') ||
      this.explicit.has('foreColor') ||
      this.explicit.has('fontFamily') ||
      this.explicit.has('fontStyle') ||
      this.explicit.has('fontSize') ||
      this.explicit.has('fontWeight') ||
      this.explicit.has('displayMode') ||
      this.locationSet
    );
  },
  /** True when a property was set explicitly (not the built-in default). */
  _explicit(key: string): boolean {
    return this.explicit.has(key);
  },
} satisfies ThisType<CommentState>;
