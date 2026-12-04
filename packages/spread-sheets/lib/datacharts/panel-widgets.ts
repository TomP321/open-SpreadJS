import { dtext } from './panel-captions.ts';

export function chartPanelTabLabel(doc: Document, text: string, active: boolean): HTMLElement {
    const span = doc.createElement('span');
    span.textContent = text;
    span.setAttribute('style', `cursor:pointer;padding:4px 0;font-size:13px;color:${active ? '#2e8b57' : '#666'};border-bottom:2px solid ${active ? '#2e8b57' : 'transparent'}`);
    return span;
}

export function chartPanelSection(doc: Document, name: string): HTMLElement {
    const wrap = doc.createElement('div');
    wrap.setAttribute('style', 'border-bottom:1px solid #f2f2f2');
    const header = doc.createElement('div');
    header.setAttribute('style', 'display:flex;align-items:center;justify-content:space-between;padding:8px 12px;color:#2e8b57;cursor:pointer');
    header.textContent = dtext(`section.${name}`, name);
    const arrow = doc.createElement('span');
    arrow.textContent = '>';
    arrow.setAttribute('style', 'color:#999');
    header.append(arrow);
    const body = doc.createElement('div');
    body.setAttribute('style', 'display:none;padding:6px 12px');
    header.addEventListener('click', () => {
        body.style.display = body.style.display === 'none' ? '' : 'none';
    });
    wrap.append(header, body);
    return wrap;
}
