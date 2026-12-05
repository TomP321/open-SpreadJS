import { describe, expect, it } from 'vitest';
import { getResources, setResources } from '@mescius/spread-sheets-designer';

describe('Registrazione delle risorse italiane dal barrel', () => {
  it('applica il catalogo italiano conservando le risorse aggiuntive', async () => {
    setResources({
      ribbon: { home: { bold: 'Bold' } },
      custom: { greeting: 'Ciao' },
    });
    expect(getResources()).toMatchObject({
      ribbon: { home: { bold: 'Bold' } },
    });

    const { resources, italianResources } = await import('../lib/main.ts');

    expect(resources).toBe(italianResources);
    expect(resources.ribbon.home.bold).toBe('Grassetto');
    expect(italianResources.formatDialog.title).toBe('Formato celle');
    expect(getResources()).toMatchObject({
      ribbon: { home: { bold: 'Grassetto' } },
      formatDialog: { title: 'Formato celle' },
      custom: { greeting: 'Ciao' },
    });
  });
});
