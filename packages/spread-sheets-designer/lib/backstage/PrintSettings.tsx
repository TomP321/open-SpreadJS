import { Flex, theme } from 'antd';
import type { FC } from 'react';
import { DesignerIcon } from '../icons.tsx';
import { useDesigner } from '../store.ts';
import { printInfoOf } from '../core-internals.ts';
import { PAPER_ITEMS } from '../page-setup.ts';
import { SettingSelect } from './SettingSelect.tsx';
import { useBackstageText } from './useBackstageText.ts';

export const PrintSettings: FC = () => {
  const d = useDesigner();
  const { token } = theme.useToken();
  const bs = useBackstageText();
  const sheet = d.getWorkbook().getActiveSheet();
  const pi = printInfoOf(sheet);
  // GC.Spread.Sheets.Print.PrintPageOrientation: portrait = 1, landscape = 2.
  const PO = d.gc.Spread.Sheets.Print.PrintPageOrientation;
  const orientationLabel = Number(pi.orientation()) === Number(PO.landscape) ? 'landscape' : 'portrait';
  const paperKind = pi.paperSize().kind();
  const scaling = pi.fitPagesWide() > 0 || pi.fitPagesTall() > 0 ? 'fit' : 'none';

  return (
    <Flex vertical gap="small">
      <SettingSelect
        icon={<DesignerIcon className="file-menu-print" size={token.fontSizeLG} />}
        text={orientationLabel === 'landscape' ? bs('landscape', 'Landscape Orientation') : bs('portrait', 'Portrait Orientation')}
        value={orientationLabel}
        onChange={(next) => { pi.orientation(next === 'landscape' ? PO.landscape : PO.portrait); d.invalidate(); }}
        items={[
          { key: 'portrait', text: bs('portrait', 'Portrait Orientation') },
          { key: 'landscape', text: bs('landscape', 'Landscape Orientation') },
        ]}
      />
      <SettingSelect
        icon={<DesignerIcon className="file-menu-print" size={token.fontSizeLG} />}
        text={(PAPER_ITEMS.find((item) => item.kind === paperKind)?.text ?? 'Letter')}
        sub={PAPER_ITEMS.find((item) => item.kind === paperKind)?.size}
        value={String(paperKind)}
        onChange={(next) => { pi.paperSize().kind(Number(next)); d.invalidate(); }}
        items={PAPER_ITEMS.map((item) => ({ key: String(item.kind), text: item.text, sub: item.size }))}
      />
      <SettingSelect
        icon={<DesignerIcon className="file-menu-print" size={token.fontSizeLG} />}
        text={bs('marginsNormal', 'Normal')}
        sub={bs('marginsNormalHint', 'Top:0.75" Bottom:0.75" Left:0.7" ...')}
        value="normal"
        onChange={() => { pi.margin({ top: 75, bottom: 75, left: 70, right: 70, header: 30, footer: 30 }); d.invalidate(); }}
        items={[
          { key: 'normal', text: bs('marginsNormal', 'Normal'), sub: bs('marginsNormalHint', 'Top:0.75" Bottom:0.75" Left:0.7" ...') },
          { key: 'wide', text: bs('marginsWide', 'Wide'), sub: bs('marginsWideHint', 'Top:1" Bottom:1" Left:0.7" ...') },
          { key: 'narrow', text: bs('marginsNarrow', 'Narrow'), sub: bs('marginsNarrowHint', 'Top:0.75" Bottom:0.75" Left:0.25" ...') },
        ]}
      />
      <SettingSelect
        icon={<DesignerIcon className="file-menu-print" size={token.fontSizeLG} />}
        text={scaling === 'none' ? bs('noScaling', 'No Scaling') : bs('fitToPage', 'Fit to Page')}
        sub={scaling === 'none' ? bs('noScalingHint', 'Print sheets at their actual size') : bs('fitToPageHint', 'Shrink or enlarge to fit on the specified number of pages')}
        value={scaling}
        onChange={(next) => {
          if (next === 'none') { pi.fitPagesWide(0); pi.fitPagesTall(0); }
          else { pi.fitPagesWide(1); pi.fitPagesTall(1); }
          d.invalidate();
        }}
        items={[
          { key: 'none', text: bs('noScaling', 'No Scaling'), sub: bs('noScalingHint', 'Print sheets at their actual size') },
          { key: 'fit', text: bs('fitSheetOnePage', 'Fit Sheet on One Page'), sub: bs('fitSheetOnePageHint', 'Fit all content on one page') },
        ]}
      />
    </Flex>
  );
};
