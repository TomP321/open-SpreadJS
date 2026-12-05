import { describe, expect, it } from 'vitest';
import {
  englishResources,
  getResources,
  setResources,
} from '@mescius/spread-sheets-designer';

describe('Registrazione delle risorse inglesi dal barrel', () => {
  it('ripristina le etichette inglesi senza sostituire le risorse aggiuntive', async () => {
    setResources({
      ribbon: { home: { bold: 'Grassetto' } },
      custom: { greeting: 'Ciao' },
    });
    expect(getResources()).toMatchObject({
      ribbon: { home: { bold: 'Grassetto' } },
    });

    const { resources } = await import('../lib/main.ts');

    expect(resources).toBe(englishResources);
    expect(resources.ribbon.home.bold).toBe('Bold');
    expect(getResources()).toMatchObject({
      ribbon: { home: { bold: 'Bold' } },
      custom: { greeting: 'Ciao' },
    });
  });
});
