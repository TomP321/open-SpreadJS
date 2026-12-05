import type { FC } from 'react';
import { Flex } from 'antd';
import { HyperlinkPlaceList } from './HyperlinkPlaceList.tsx';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { definedNames } from '../defined-names.ts';
import { T } from './t.ts';

/** TASK 149 (probe6-hlink, official): the "Or select a place in this document:" picker of the
 *  hyperlink dialog — group captions plus the sheet list under "Cell Reference" and the defined
 *  names under "Defined Names"; a sheet click writes `<name>!A1` into the reference field. */
export interface HyperlinkPlaceBodyProps {
  designer: Designer;
  update: (path: string | undefined, value: unknown) => void;
}

export const HyperlinkPlaceBody: FC<HyperlinkPlaceBodyProps> = ({
  designer,
  update,
}) => {
  const wb = designer.getWorkbook();
  const sheets = Array.from({ length: wb.getSheetCount() }, (_, i) =>
    wb.getSheet(i),
  );
  const names = definedNames(wb).filter(
    (entry) => !entry.readOnly && entry.name,
  );
  const quote = (name: string): string =>
    /^[A-Za-z_][\w.]*$/.test(name) ? name : `'${name.replace(/'/g, "''")}'`;
  const select = (reference: string) => update('reference', reference);
  return (
    <Flex vertical gap="small">
      <div className="gc-dialog-label">
        {T('orSelectAPlace', 'Or select a place in this document:')}
      </div>
      <HyperlinkPlaceList
        label={T('cellReferenceGroup', 'Cell Reference')}
        places={sheets.map((sheet) => ({
          id: sheet.name(),
          label: sheet.name(),
          reference: `${quote(sheet.name())}!A1`,
        }))}
        onSelect={select}
      />
      <HyperlinkPlaceList
        label={T('definedNamesGroup', 'Defined Names')}
        places={names.map((entry) => ({
          id: String(entry.id),
          label: entry.name,
          reference: `=${entry.name}`,
        }))}
        onSelect={select}
      />
    </Flex>
  );
};
