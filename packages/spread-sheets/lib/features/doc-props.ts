import type { Workbook } from '../workbook.ts';
import { clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { CoreDocProps, AppDocProps } from './workbook-manager-types.ts';
import { CustomDocPropsManager } from './custom-doc-props-manager.ts';

/**
 * The object behind `wb.docProps`: the core and application property records plus
 * the custom property manager. The trial exposes all three as accessors on the
 * prototype.
 */
export class DocProps {
  private readonly core: CoreDocProps = {};
  private readonly app: AppDocProps = {};
  readonly customDocPropsManager: CustomDocPropsManager;
  constructor(workbook?: Workbook) {
    this.customDocPropsManager = new CustomDocPropsManager(workbook);
  }
  get coreDocProps(): CoreDocProps {
    return this.core;
  }
  get appDocProps(): AppDocProps {
    return this.app;
  }
  /** @internal `docProps` JSON for `toJSON`. */
  _toJSON(): JsonRecord {
    const result: JsonRecord = {
      docPropsApp: clone(this.app) as JsonRecord,
      docPropsCore: clone(this.core) as JsonRecord,
    };
    const custom = this.customDocPropsManager._toJSON();
    if (custom) result.docPropsCustom = custom;
    return result;
  }
  /** @internal Reads the `docProps` JSON of `fromJSON`. */
  _fromJSON(json: unknown): void {
    const source = json as JsonRecord | undefined;
    for (const key of Object.keys(this.core)) delete this.core[key];
    for (const key of Object.keys(this.app)) delete this.app[key];
    Object.assign(this.core, (source?.docPropsCore as JsonRecord | undefined) ?? {});
    Object.assign(this.app, (source?.docPropsApp as JsonRecord | undefined) ?? {});
    this.customDocPropsManager._fromJSON(source?.docPropsCustom);
  }
}
