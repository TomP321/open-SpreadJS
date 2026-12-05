import { useState, type FC } from 'react';
import { Button, Input as AntInput, Flex, Modal, theme } from 'antd';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GCRoot } from '../core-internals.ts';
import { resolveText } from '../resolve.ts';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { T } from './t.ts';
import { STANDARD_COLORS, paletteColor } from './palette-colors.ts';

/* More Colors... sub-dialog (our own, the trial's content could not be captured): a hex field
 * plus the palette; picks a background colour name/hex. Fill Effects... offers a two-colour
 * gradient; the trial writes a gradient fill there — we record a named gradient instead. */
interface MoreColorsPopupProps {
  gc: GCRoot;
  designer: Designer;
  initial: string;
  onPick: (v: string) => void;
  onClose: () => void;
}

export const MoreColorsPopup: FC<MoreColorsPopupProps> = ({
  gc,
  designer,
  initial,
  onPick,
  onClose,
}) => {
  const okText = resolveText('${res.ok}', designer.resources) || 'OK';
  const cancelText =
    resolveText('${res.cancel}', designer.resources) || 'Cancel';
  const [hex, setHex] = useState(
    /^#[0-9a-f]{6}$/i.test(initial) ? initial : '#000000',
  );
  const { token } = theme.useToken();
  const surfaceStyle = useDialogSurfaceStyle();
  return (
    <Modal
      open
      destroyOnHidden
      centered
      width={token.controlHeight * 12}
      style={{ maxWidth: `calc(100vw - ${token.margin * 2}px)` }}
      title={T('colors', 'Colors')}
      getContainer={false}
      keyboard={false}
      closable={false}
      scrollLock={false}
      focusable={{ trap: false, focusTriggerAfterClose: false }}
      mask={{ closable: true }}
      zIndex={2100}
      onCancel={onClose}
      footer={[
        <Button key="ok" type="primary" onClick={() => onPick(hex)}>
          {okText}
        </Button>,
        <Button key="cancel" onClick={onClose}>
          {cancelText}
        </Button>,
      ]}
    >
      <Flex vertical gap="middle" style={surfaceStyle}>
        <div className="gc-num-palette-row">
          {STANDARD_COLORS.map((name) => (
            <div
              key={name}
              role="option"
              aria-label={name}
              title={name}
              className="gc-num-palette-swatch"
              style={{ background: paletteColor(gc, name) }}
              onClick={() => onPick(name)}
            />
          ))}
        </div>
        <Flex align="center" gap="small">
          <span>{T('hex', 'Hex:')}</span>
          <AntInput
            size="small"
            aria-label={T('hexColor', 'Hex color')}
            value={hex}
            onChange={(event) => setHex(event.target.value)}
          />
          <span
            className="gc-num-colordd-swatch"
            style={{
              background: paletteColor(gc, hex),
              minWidth: token.controlHeightSM,
            }}
          />
        </Flex>
      </Flex>
    </Modal>
  );
};
