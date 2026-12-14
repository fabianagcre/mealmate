import { describe, expect, it } from 'vitest';
import { scaleQuantity, stepMinutes } from './recipe';

describe('scaleQuantity', () => {
  it('escala gramos y redondea a 5', () => {
    expect(scaleQuantity('300 g', 4 / 3)).toBe('400 g');
    expect(scaleQuantity('8 g', 0.5)).toBe('4 g');
  });
  it('escala unidades en medios', () => {
    expect(scaleQuantity('3 unidades', 0.5)).toBe('1½ unidades');
  });
  it('deja igual lo que no empieza con número', () => {
    expect(scaleQuantity('al gusto', 2)).toBe('al gusto');
  });
});

describe('stepMinutes', () => {
  it('lee los minutos de un paso', () => {
    expect(stepMinutes('Cocina las lentejas durante 30 minutos.')).toBe(30);
    expect(stepMinutes('Hornea 15 min.')).toBe(15);
    expect(stepMinutes('Sirve caliente.')).toBeNull();
  });
});
