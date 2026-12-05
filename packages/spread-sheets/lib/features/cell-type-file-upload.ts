import { asRecord } from '../object-access.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';
import { Base } from './cell-type-base.ts';
import { instanceProperties } from '../not-implemented.ts';

/**
 * Tipo di cella con impostazioni di selezione file, anteprima e percorso del valore.
 * @remarks Parziale: usa il renderer di testo base; nel core non sono implementati caricamento, anteprima, download,
 * azione di rimozione e applicazione di limiti di dimensione o filtri.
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
  /** @remarks Filtro file memorizzato, non applicato da un selettore. */
  accept(value?: string): unknown {
    return this.prop('accept', value);
  }
  /** @remarks Flag memorizzato; non è implementata un'azione di rimozione dedicata. */
  isClearEnabled(value?: boolean): unknown {
    return this.prop('isClearEnabled', value);
  }
  /** @remarks Flag memorizzato; non è implementata un'azione di download. */
  isDownloadEnabled(value?: boolean): unknown {
    return this.prop('isDownloadEnabled', value);
  }
  /** @remarks Flag memorizzato; non è implementata un'azione di anteprima. */
  isPreviewEnabled(value?: boolean): unknown {
    return this.prop('isPreviewEnabled', value);
  }
  /** Distanza memorizzata in pixel; non è usata da un renderer di caricamento dedicato. */
  marginBottom(value?: number): unknown {
    return this.prop('marginBottom', value);
  }
  /** Distanza memorizzata in pixel; non è usata da un renderer di caricamento dedicato. */
  marginLeft(value?: number): unknown {
    return this.prop('marginLeft', value);
  }
  /** Distanza memorizzata in pixel; non è usata da un renderer di caricamento dedicato. */
  marginRight(value?: number): unknown {
    return this.prop('marginRight', value);
  }
  /** Distanza memorizzata in pixel; non è usata da un renderer di caricamento dedicato. */
  marginTop(value?: number): unknown {
    return this.prop('marginTop', value);
  }
  /** Limite di dimensione richiesto in byte (default 2048), non applicato. */
  maxSize(value?: number): unknown {
    return this.prop('maxSize', value);
  }
  /** Value path of the file info; an explicit `valuePath(undefined)` clears it to `null`. */
  valuePath(value?: string): unknown {
    if (arguments.length === 0) return this.props.valuePath;
    this.props.valuePath = value === undefined ? null : String(value);
    return this;
  }
  override fromJSON(settings: unknown): void {
    const json = asRecord(deserializeValue(settings));
    for (const key of Object.keys(this.props))
      if (json[key] !== undefined) this.props[key] = json[key];
    if (json.valuePath === null) this.props.valuePath = null;
    // JSON restore preserves the raw command; rejecting it here would change the public restore behavior.
    if (json.previewCommand !== undefined)
      this.previewCommand = json.previewCommand as
        string | ((file: unknown) => void);
  }
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    for (const key of [
      'marginTop',
      'marginRight',
      'marginBottom',
      'marginLeft',
      'maxSize',
      'accept',
      'isPreviewEnabled',
      'isDownloadEnabled',
      'isClearEnabled',
    ])
      if (
        this.props[key] !== undefined &&
        this.props[key] !== { ...FileUpload.defaults }[key]
      )
        result[key] = this.props[key];
    if (this.props.valuePath !== 'dataUrl')
      result.valuePath = this.props.valuePath ?? null;
    if (this.previewCommand !== undefined)
      result.previewCommand = this.previewCommand;
    return result;
  }
  /** Serialisation baseline: the trial only writes what differs from these values. */
  static readonly defaults: JsonRecord = {
    accept: '',
    isClearEnabled: true,
    isDownloadEnabled: true,
    isPreviewEnabled: true,
    marginBottom: 2,
    marginLeft: 2,
    marginRight: 2,
    marginTop: 2,
    maxSize: 2048,
    valuePath: 'dataUrl',
  };
}
// The contract declares `previewCommand` as a data property; the accessor keeps it discoverable
// on the prototype until a value is assigned.
instanceProperties(FileUpload, 'previewCommand');
