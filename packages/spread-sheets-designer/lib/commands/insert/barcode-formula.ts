const escapeText = (value: string): string =>
  `"${String(value).replace(/"/g, '""')}"`;
const quiet = (value: unknown): string =>
  value === undefined || value === null || value === '' || Number(value) === 0
    ? ''
    : String(Number(value));

/** Builds the BC_* formula exactly like the trial's Barcode dialog (defaults included). */
export function barcodeFormula(data: Record<string, unknown>): string {
  const type = String(data.barcodeType ?? 'QRCODE');
  const value = String(data.value ?? '');
  const color = String(data.color ?? '#000');
  const back = String(data.backColor ?? '#FFF');
  const numeric =
    /^(EAN13|EAN8)$/.test(type) && /^\d+$/.test(value)
      ? value
      : escapeText(value);
  if (type === 'QRCODE') {
    const model = String(data.model ?? '2');
    const version = String(data.version ?? 'auto');
    const mask = String(data.mask ?? 'auto');
    const connection = data.connection ? 'TRUE' : 'FALSE';
    const connectionNo = Number(data.connectionNo ?? 0);
    const charCode = data.charCode ? escapeText(String(data.charCode)) : '';
    const charset = escapeText(String(data.charset ?? 'UTF-8'));
    const quietZones = [
      'quietLeft',
      'quietTop',
      'quietRight',
      'quietBottom',
    ].map((key) => quiet(data[key]));
    return `BC_QRCODE(${numeric},${escapeText(color)},${escapeText(back)},"${String(data.errorLevel ?? 'L')}",${model},"${version}","${mask}",${connection},${connectionNo},${charCode},${charset},${quietZones[0]},${quietZones[1]},${quietZones[2]},${quietZones[3]})`;
  }
  const showLabel = data.showLabel ? 'TRUE' : 'FALSE';
  const labelPosition = escapeText(
    String(data.labelPosition ?? 'top').toLowerCase(),
  );
  const quietZones = ['quietLeft', 'quietTop', 'quietRight', 'quietBottom'].map(
    (key) => quiet(data[key]),
  );
  const fontStyle = data.fontStyle ? escapeText(String(data.fontStyle)) : '';
  const fontWeight = data.fontWeight ? escapeText(String(data.fontWeight)) : '';
  const decoration = data.textDecoration
    ? escapeText(String(data.textDecoration))
    : '';
  const addOn = data.addOn ? escapeText(String(data.addOn)) : '';
  const addOnPosition = data.addOnLabelPosition
    ? escapeText(String(data.addOnLabelPosition))
    : '';
  const align = data.textAlign ? escapeText(String(data.textAlign)) : '';
  const family = data.fontFamily ? escapeText(String(data.fontFamily)) : '';
  const size = data.fontSize ? String(Number(data.fontSize)) : '';
  return `BC_${type}(${numeric},${escapeText(color)},${escapeText(back)},${showLabel},${quietZones[0]},${quietZones[1]},${labelPosition},${fontStyle},${fontWeight},${decoration},${addOn},${addOnPosition},${align},${family},${size},${quietZones[2]},)`;
}
