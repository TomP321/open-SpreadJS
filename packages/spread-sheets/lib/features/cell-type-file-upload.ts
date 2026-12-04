import { asRecord } from '../object-access.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';
import { Base } from './cell-type-base.ts';
import { instanceProperties } from '../not-implemented.ts';

/**
 * Cell type holding file selection, preview and value-path settings.
 * @remarks Partial: the base text renderer is used; no upload, preview, download,
 * clear action or size/filter enforcement is implemented in the core.
 */
export class FileUpload extends Base {
  override typeName = '19';
  /**
   * `previewCommand` is a declared data property: the accessor lives on the prototype (an
   * unassigned read answers `undefined`, the trial's answer) and a write stores an own field.
   */
  declare previewCommand?: string | ((file: unknown) => void);
  private props: JsonRecord = {
    accept: '',
    isClearEnabled: true,
    isDownloadEnabled: true,
    isPreviewEnabled: true,
    marginTop: 2,
    marginRight: 2,
    marginBottom: 2,
    marginLeft: 2,
    maxSize: 2048,
    valuePath: 'dataUrl',
  };
  private prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key];
    this.props[key] = typeof value === 'number' ? Number(value) : value;
    return this;
  }
  /** @remarks Stored file filter; not enforced by a picker. */
  accept(value?: string): unknown { return this.prop('accept', value); }
  /** @remarks Stored flag; no dedicated clear action is implemented. */
  isClearEnabled(value?: boolean): unknown { return this.prop('isClearEnabled', value); }
  /** @remarks Stored flag; no download action is implemented. */
  isDownloadEnabled(value?: boolean): unknown { return this.prop('isDownloadEnabled', value); }
  /** @remarks Stored flag; no preview action is implemented. */
  isPreviewEnabled(value?: boolean): unknown { return this.prop('isPreviewEnabled', value); }
  /** Stored inset in pixels; not used by a dedicated upload renderer. */
  marginBottom(value?: number): unknown { return this.prop('marginBottom', value); }
  /** Stored inset in pixels; not used by a dedicated upload renderer. */
  marginLeft(value?: number): unknown { return this.prop('marginLeft', value); }
  /** Stored inset in pixels; not used by a dedicated upload renderer. */
  marginRight(value?: number): unknown { return this.prop('marginRight', value); }
  /** Stored inset in pixels; not used by a dedicated upload renderer. */
  marginTop(value?: number): unknown { return this.prop('marginTop', value); }
  /** Requested size limit in bytes (default 2048); not enforced. */
  maxSize(value?: number): unknown { return this.prop('maxSize', value); }
  /** Value path of the file info; an explicit `valuePath(undefined)` clears it to `null`. */
  valuePath(value?: string): unknown {
    if (arguments.length === 0) return this.props.valuePath;
    this.props.valuePath = value === undefined ? null : String(value);
    return this;
  }
  override fromJSON(settings: unknown): void {
    const json = asRecord(deserializeValue(settings));
    for (const key of Object.keys(this.props)) if (json[key] !== undefined) this.props[key] = json[key];
    if (json.valuePath === null) this.props.valuePath = null;
    // JSON restore preserves the raw command; rejecting it here would change the public restore behavior.
    if (json.previewCommand !== undefined) this.previewCommand = json.previewCommand as string | ((file: unknown) => void);
  }
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    for (const key of ['marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'maxSize', 'accept', 'isPreviewEnabled', 'isDownloadEnabled', 'isClearEnabled'])
      if (this.props[key] !== undefined && this.props[key] !== ({ ...FileUpload.defaults })[key]) result[key] = this.props[key];
    if (this.props.valuePath !== 'dataUrl') result.valuePath = this.props.valuePath ?? null;
    if (this.previewCommand !== undefined) result.previewCommand = this.previewCommand;
    return result;
  }
  /** Serialisation baseline: the trial only writes what differs from these values. */
  static readonly defaults: JsonRecord = { accept: '', isClearEnabled: true, isDownloadEnabled: true, isPreviewEnabled: true, marginBottom: 2, marginLeft: 2, marginRight: 2, marginTop: 2, maxSize: 2048, valuePath: 'dataUrl' };
}
// The contract declares `previewCommand` as a data property; the accessor keeps it discoverable
// on the prototype until a value is assigned.
instanceProperties(FileUpload, 'previewCommand');
