import { Button, Flex, InputNumber, Typography, theme } from 'antd';
import { useCallback, useRef, useState, type FC } from 'react';
import type { useDesigner } from '../store.ts';
import {
  printPreviewApiOf,
  type PrintPreviewPageModel,
  type PrintPreviewRun,
} from '../core-internals.ts';

interface PreviewPage {
  sheet: PrintPreviewRun['sheet'];
  page: PrintPreviewPageModel;
  images: Record<string, HTMLImageElement>;
}

interface PrintPreviewPaneProps {
  d: ReturnType<typeof useDesigner>;
  scope: string;
  from: string;
  to: string;
  tick: number;
  ofLabel: string;
}

export const PrintPreviewPane: FC<PrintPreviewPaneProps> = ({
  d,
  scope,
  from,
  to,
  tick,
  ofLabel,
}) => {
  const { token } = theme.useToken();
  const cancelLoad = useRef<() => void>(() => undefined);
  const [state, setState] = useState<{ pages: PreviewPage[]; index: number }>({
    pages: [],
    index: 1,
  });
  const api = printPreviewApiOf(d.gc);
  // A new request replaces the previous one; detaching also invalidates pending images.
  const mountArea = useCallback(
    (element: HTMLDivElement | null): void => {
      cancelLoad.current();
      if (!element) return;
      let alive = true;
      cancelLoad.current = () => {
        alive = false;
      };
      void (async () => {
        if (!api) {
          setState({ pages: [], index: 1 });
          return;
        }
        const wb = d.getWorkbook();
        const indexes = wb.sheets
          .map((_, i) => i)
          .filter((i) =>
            scope === 'active'
              ? i === wb.getActiveSheetIndex()
              : wb.getSheet(i).visible() !== 0,
          );
        const runs = api.collectPrintPages(wb, indexes);
        const pages: PreviewPage[] = [];
        for (const run of runs) {
          const images = await api.loadPrintImages(
            api.collectPrintImages(run.sheet),
          );
          for (const page of run.pages)
            pages.push({ sheet: run.sheet, page, images });
        }
        const fromN = Math.max(1, Number(from) || 1);
        const toN = Math.max(fromN, Number(to) || fromN);
        const sliced = Number(from) ? pages.slice(fromN - 1, toN) : pages;
        if (alive)
          setState((old) => ({
            pages: sliced,
            index: Math.min(old.index, Math.max(1, sliced.length)),
          }));
      })().catch(() => {
        /* preview is best-effort; the pane simply stays empty */
      });
    },
    [api, d, scope, from, to, tick],
  );
  const active = state.pages[Math.min(state.index, state.pages.length) - 1];
  const paintCanvas = useCallback(
    (canvas: HTMLCanvasElement | null): void => {
      if (!canvas || !api || !active) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const area = canvas.parentElement?.getBoundingClientRect();
      // The page is as tall as the area allows (11px of air above it), never wider than the area.
      const fit = Math.min(
        1,
        ((area?.width ?? 800) - 2) / active.page.paperSize.width,
        Math.max(
          0.15,
          ((area?.height ?? 560) - 12) / active.page.paperSize.height,
        ),
      );
      canvas.width = Math.round(active.page.paperSize.width * fit);
      canvas.height = Math.round(active.page.paperSize.height * fit);
      ctx.setTransform(fit, 0, 0, fit, 0, 0);
      api.paintPrintPage(
        ctx,
        active.sheet,
        active.page,
        active.images,
        state.pages.length,
      );
    },
    [api, active, state.pages.length],
  );
  const setPage = (index: number): void =>
    setState((old) => ({
      ...old,
      index: Math.min(Math.max(1, index), Math.max(1, old.pages.length)),
    }));
  return (
    <Flex
      vertical
      className="gc-designer-backstage-preview"
      style={{ background: token.colorFillAlter }}
    >
      <div
        className="gc-designer-backstage-preview-area"
        ref={mountArea}
        style={{ padding: token.paddingLG }}
      >
        {active ? (
          <canvas
            ref={paintCanvas}
            className="gc-designer-backstage-preview-canvas"
          />
        ) : (
          <div />
        )}
      </div>
      <Flex align="center" className="gc-designer-backstage-preview-nav">
        <Button
          aria-label="Previous page"
          onClick={() => setPage(state.index - 1)}
          disabled={state.index <= 1}
        >
          ‹
        </Button>
        <InputNumber
          aria-label="Page number"
          min={1}
          max={Math.max(1, state.pages.length)}
          value={state.pages.length ? state.index : null}
          onChange={(value) => setPage(value || 1)}
        />
        <Typography.Text>{`${ofLabel} ${state.pages.length}`}</Typography.Text>
        <Button
          aria-label="Next page"
          onClick={() => setPage(state.index + 1)}
          disabled={state.index >= state.pages.length}
        >
          ›
        </Button>
      </Flex>
    </Flex>
  );
};
