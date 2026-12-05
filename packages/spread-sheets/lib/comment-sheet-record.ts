import { deserializeValue, JsonRecord } from './serialization.ts';
import type { CommentState } from './comment-model-state.ts';

export const commentSheetRecordMethods = {
  /** Serialize into the official sheet `c` record (all defaults present). */
  _toSheetRecord(): JsonRecord {
    const record: JsonRecord = {
      text: this.content,
      visible:
        this.props.visible === undefined ? true : Boolean(this.props.visible),
      isCostumized: false,
      locked:
        this.props.locked === undefined ? true : Boolean(this.props.locked),
      aligner: 0,
      hAlign: Number(this.props.horizontalAlign ?? 0),
      vAlign: 0,
    };
    if (this.explicit.has('width')) record.width = Number(this.props.width);
    if (this.explicit.has('height')) record.height = Number(this.props.height);
    if (this.explicit.has('foreColor')) record.fontColor = this.props.foreColor;
    if (this.explicit.has('fontSize'))
      record.fontSize = Number(this.props.fontSize);
    if (this.explicit.has('fontFamily'))
      record.fontFamily = this.props.fontFamily;
    if (this.explicit.has('fontStyle')) record.fontStyle = this.props.fontStyle;
    if (this.explicit.has('fontWeight'))
      record.fontWeight = this.props.fontWeight;
    if (this.explicit.has('displayMode'))
      record.displayMode = Number(this.props.displayMode);
    if (this.locationSet) record.location = { ...this.locationValue };
    return record;
  },
  /** Load from an official sheet `c` record. */
  _fromSheetRecord(record: JsonRecord): void {
    this.materialized = true;
    this.content = String(record.text ?? '');
    for (const [key, raw] of Object.entries(record)) {
      const value = deserializeValue(raw);
      switch (key) {
        case 'text':
          break;
        case 'fontColor':
          this.props.foreColor = value;
          this.explicit.add('foreColor');
          break;
        case 'hAlign':
          this.props.horizontalAlign = Number(value);
          this.explicit.add('horizontalAlign');
          break;
        case 'aligner':
        case 'vAlign':
          this.props[key] = value;
          break;
        case 'isCostumized':
          break;
        case 'width':
        case 'height':
          this.props[key] = Number(value);
          this.explicit.add(key);
          break;
        case 'fontSize':
          this.props.fontSize = Number(value);
          this.explicit.add(key);
          break;
        default:
          this.props[key] = value;
          this.explicit.add(key);
      }
    }
    if (record.location) {
      // The open sheet record carries a nested location; coordinates are coerced below.
      const location = record.location as JsonRecord;
      this.locationValue = {
        x: Number(location.x ?? 9),
        y: Number(location.y ?? -18),
      };
      this.locationSet = true;
    }
  },
} satisfies ThisType<CommentState>;
