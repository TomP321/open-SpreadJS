/* TASK 111 #1 (Format Cells > Fill > Fill Effect...): the trial dialog writes
 * `style.backColor = {degree, stops}` (Horizontal 90, Vertical 0, Diagonal up 45,
 * Diagonal down 135 — probed on the trial) or `{stops, type:'path', left, top,
 * right, bottom}` for From corner (0) / From center (0.5). The dialog model and
 * the style writer must produce these objects exactly. */
import { describe, expect, it } from 'vitest';
import {
  buildGradientObject,
  readGradientState,
} from '../lib/dialogs/fill-effect.ts';

const resolve = (name: string): string =>
  name === 'Accent 1' ? '#5b9bd5' : name;

describe('Fill Effect gradient model (trial-parity writes)', () => {
  it('maps the six shadings to the trial objects', () => {
    const base = { color1: '#ffffff', color2: 'Accent 1' };
    expect(
      buildGradientObject(resolve, { ...base, shading: 'Horizontal' }),
    ).toEqual({
      degree: 90,
      stops: [
        { color: '#ffffff', position: 0 },
        { color: '#5b9bd5', position: 1 },
      ],
    });
    expect(
      buildGradientObject(resolve, { ...base, shading: 'Vertical' }),
    ).toEqual({
      degree: 0,
      stops: [
        { color: '#ffffff', position: 0 },
        { color: '#5b9bd5', position: 1 },
      ],
    });
    expect(
      buildGradientObject(resolve, { ...base, shading: 'Diagonal up' }),
    ).toEqual({
      degree: 45,
      stops: [
        { color: '#ffffff', position: 0 },
        { color: '#5b9bd5', position: 1 },
      ],
    });
    expect(
      buildGradientObject(resolve, { ...base, shading: 'Diagonal down' }),
    ).toEqual({
      degree: 135,
      stops: [
        { color: '#ffffff', position: 0 },
        { color: '#5b9bd5', position: 1 },
      ],
    });
    expect(
      buildGradientObject(resolve, { ...base, shading: 'From corner' }),
    ).toEqual({
      stops: [
        { color: '#ffffff', position: 0 },
        { color: '#5b9bd5', position: 1 },
      ],
      type: 'path',
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
    });
    expect(
      buildGradientObject(resolve, { ...base, shading: 'From center' }),
    ).toEqual({
      stops: [
        { color: '#ffffff', position: 0 },
        { color: '#5b9bd5', position: 1 },
      ],
      type: 'path',
      top: 0.5,
      right: 0.5,
      left: 0.5,
      bottom: 0.5,
    });
  });

  it('reads a stored gradient back into the dialog state', () => {
    expect(
      readGradientState({
        degree: 135,
        stops: [
          { color: '#ffffff', position: 0 },
          { color: '#5B9BD5', position: 1 },
        ],
      }),
    ).toEqual({
      color1: '#ffffff',
      color2: '#5B9BD5',
      shading: 'Diagonal down',
    });
    expect(
      readGradientState({
        type: 'path',
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        stops: [
          { color: '#fff', position: 0 },
          { color: '#000', position: 1 },
        ],
      })?.shading,
    ).toBe('From corner');
    expect(
      readGradientState({
        type: 'path',
        left: 0.5,
        top: 0.5,
        right: 0.5,
        bottom: 0.5,
        stops: [
          { color: '#fff', position: 0 },
          { color: '#000', position: 1 },
        ],
      })?.shading,
    ).toBe('From center');
    expect(
      readGradientState({
        type: 11,
        patternColor: '#000',
        backgroundColor: '#f00',
      }),
    ).toBeUndefined();
  });
});
