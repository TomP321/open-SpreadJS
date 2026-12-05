import type { FC } from 'react';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { BarcodeFieldRow } from './BarcodeFieldRow.tsx';
import {
  barcodeTypeItems,
  barcodeQrOptions,
  barcodeLineOptions,
  type BarcodeField,
} from './barcode-fields.ts';
import { DialogCombo } from './DialogCombo.tsx';
import type { DialogData } from '../designer-api.ts';
import { T } from './t.ts';

/** Barcode dialog: the trial's nine common fields; the type-specific options
 *  only appear once a Barcode Type is selected (like the trial, which keeps
 *  the option groups hidden in its template until the combo has a value). */
export interface BarcodeBodyProps {
  data: DialogData;
  update: (path: string, value: unknown) => void;
}

export const BarcodeBody: FC<BarcodeBodyProps> = ({ data, update }) => {
  const render = (field: BarcodeField) => (
    <BarcodeFieldRow key={field[1]} field={field} data={data} update={update} />
  );
  const type = String(data.barcodeType ?? '');
  const isQr = type === 'QRCODE' || type === 'DATAMATRIX';
  return (
    <div className="gc-barcode-body">
      {render(['Location Reference', 'location', 'text'])}
      <div className="gc-barcode-columns">
        <div className="gc-barcode-column">
          {render(['Value', 'value', 'text'])}
          {render(['Color', 'color', 'color'])}
          {render(['Quiet Zone Left', 'quietLeft', 'number'])}
          {render(['Quiet Zone Top', 'quietTop', 'number'])}
        </div>
        <div className="gc-barcode-column">
          <div className="gc-dialog-column-set gc-barcode-row">
            <span className="gc-dialog-label">
              {T('barcodeType', 'Barcode Type')}
            </span>
            <DialogCombo
              className="gc-barcode-combo gc-barcode-type"
              ariaLabel="Barcode Type"
              value={type}
              options={[
                { text: '', value: '' },
                ...barcodeTypeItems.map((item) => ({
                  text: item,
                  value: item,
                })),
              ]}
              onChange={(next) => update('barcodeType', String(next))}
            />
          </div>
          {render(['Background Color', 'backColor', 'color'])}
          {render(['Quiet Zone Right', 'quietRight', 'number'])}
          {render(['Quiet Zone Bottom', 'quietBottom', 'number'])}
        </div>
      </div>
      {type && (
        <TemplateGroupBox
          className="gc-dialog-groupbox gc-barcode-options"
          label={T('barcodeOptions', 'Barcode Options')}
        >
          <div className="gc-barcode-columns">
            <div className="gc-barcode-column">
              {(isQr
                ? barcodeQrOptions.slice(0, 2)
                : barcodeLineOptions.slice(0, 2)
              ).map(render)}
            </div>
            <div className="gc-barcode-column">
              {(isQr
                ? barcodeQrOptions.slice(2)
                : barcodeLineOptions.slice(2, 4)
              ).map(render)}
            </div>
          </div>
          {!isQr && (
            <div className="gc-barcode-columns">
              <div className="gc-barcode-column">
                {barcodeLineOptions.slice(4, 7).map(render)}
              </div>
              <div className="gc-barcode-column">
                {barcodeLineOptions.slice(7).map(render)}
              </div>
            </div>
          )}
        </TemplateGroupBox>
      )}
    </div>
  );
};
