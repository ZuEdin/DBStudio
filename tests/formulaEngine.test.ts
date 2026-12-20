import { describe, it, expect } from 'vitest';
import { evaluateFormFormula, calculateDetailedAge } from '../utils/formulaEvaluator';
import { evaluateExpression } from '../features/pages/utils/expressionEngine';

describe('Formula Evaluator (utils/formulaEvaluator.ts)', () => {
  it('evaluates basic arithmetic with field references and rounding', () => {
    const record = { Preis: 19.99, Menge: 3, Rabatt: 5 };
    expect(evaluateFormFormula('[Preis] * [Menge]', record)).toBe(59.97);
    expect(evaluateFormFormula('([Preis] * [Menge]) - [Rabatt]', record)).toBe(54.97);
  });

  it('resolves fieldMap aliases and case-insensitive record keys', () => {
    const record = { unit_price: 25, quantity: 4 };
    const fieldMap = { f_price: 'unit_price', f_qty: 'quantity' };
    expect(evaluateFormFormula('[f_price] * [f_qty]', record, fieldMap)).toBe(100);
    expect(evaluateFormFormula('[UNIT_PRICE] + 10', record)).toBe(35);
  });

  it('treats missing or empty fields as 0 in numeric calculations', () => {
    expect(evaluateFormFormula('[Preis] + [Aufschlag]', { Preis: 40 })).toBe(40);
    expect(evaluateFormFormula('', { Preis: 40 })).toBe('');
  });

  it('evaluates subtable aggregations SUM, AVG, COUNT, MIN, MAX', () => {
    const subtables = {
      Positionen: [
        { Id: 1, Gesamtpreis: 120.5 },
        { Id: 2, Gesamtpreis: 79.5 },
        { Id: 3, Gesamtpreis: 100 }
      ]
    };
    expect(evaluateFormFormula('SUM([Positionen.Gesamtpreis])', {}, undefined, subtables)).toBe(300);
    expect(evaluateFormFormula('AVG([Positionen.Gesamtpreis])', {}, undefined, subtables)).toBe(100);
    expect(evaluateFormFormula('COUNT([Positionen.Id])', {}, undefined, subtables)).toBe(3);
    expect(evaluateFormFormula('MIN([Positionen.Gesamtpreis])', {}, undefined, subtables)).toBe(79.5);
    expect(evaluateFormFormula('MAX([Positionen.Gesamtpreis])', {}, undefined, subtables)).toBe(120.5);
    expect(evaluateFormFormula('SUM([Positionen.Gesamtpreis]) * 1.19', {}, undefined, subtables)).toBe(357);
  });

  it('returns 0 for aggregations on empty subtables', () => {
    const emptySub = { Positionen: [] };
    expect(evaluateFormFormula('COUNT([Positionen.Id])', {}, undefined, emptySub)).toBe(0);
    expect(evaluateFormFormula('SUM([Positionen.Gesamtpreis])', {}, undefined, emptySub)).toBe(0);
  });

  it('computes DATEDIFF and DATEADD with ISO and German DD.MM.YYYY dates', () => {
    const record = { Start: '2026-01-01', Ende: '2026-01-15', DeDatum: '10.03.2026' };
    expect(evaluateFormFormula("DATEDIFF([Start], [Ende], 'days')", record)).toBe(14);
    expect(evaluateFormFormula("DATEADD([Start], 10, 'days')", record)).toBe('');
    expect(evaluateFormFormula("DATEDIFF([Start], [DeDatum], 'days')", record)).toBe(68);
  });

  it('evaluates logical conditions IF / IIF', () => {
    expect(evaluateFormFormula('IF([Menge] > 10, [Preis] * 0.9, [Preis])', { Menge: 20, Preis: 100 })).toBe(90);
    expect(evaluateFormFormula('IIF([Menge] > 10, [Preis] * 0.9, [Preis])', { Menge: 5, Preis: 100 })).toBe(100);
  });

  it('evaluates string concatenation and math helpers ROUND, ABS, CEIL, FLOOR', () => {
    expect(evaluateFormFormula('[Vorname] + " " + [Nachname]', { Vorname: 'Max', Nachname: 'Muster' })).toBe('Max Muster');
    expect(evaluateFormFormula('ROUND([Wert], 1)', { Wert: 3.14159 })).toBe(3.1);
    expect(evaluateFormFormula('ABS([Diff])', { Diff: -42.5 })).toBe(42.5);
    expect(evaluateFormFormula('CEIL([Wert])', { Wert: 2.1 })).toBe(3);
    expect(evaluateFormFormula('FLOOR([Wert])', { Wert: 2.9 })).toBe(2);
  });

  it('handles detailed age calculation for valid, empty, and future dates', () => {
    expect(calculateDetailedAge('')).toBe('');
    expect(calculateDetailedAge('invalid-date')).toBe('');
    expect(calculateDetailedAge('2099-01-01')).toBe('Datum in der Zukunft');
    const ageText = calculateDetailedAge('15.05.1990');
    expect(ageText).toContain('Jahre');
  });

  it('gracefully handles malformed formulas without throwing', () => {
    expect(evaluateFormFormula('((([Preis] ***', { Preis: 10 })).toBe('');
  });
});

describe('Page Expression Engine (features/pages/utils/expressionEngine.ts)', () => {
  it('evaluates mustache and Excel-style formulas with context & params', () => {
    expect(evaluateExpression('{{= [Menge] * [Preis] }}', { Menge: 5, Preis: 12.5 })).toBe(62.5);
    expect(evaluateExpression('=ROUND(10 / 3, 2)')).toBe(3.33);
    expect(evaluateExpression('IF(status === "paid", 0, amount)', { status: 'open', amount: 250 })).toBe(250);
  });

  it('supports SUM, AVG, COUNT, and DATEADD helpers', () => {
    const items = [{ total: 10 }, { total: 20 }, { total: 30 }];
    expect(evaluateExpression('SUM(items)', { items })).toBe(60);
    expect(evaluateExpression('AVG(scores)', { scores: [10, 20, 30] })).toBe(20);
    expect(evaluateExpression('COUNT(items)', { items })).toBe(3);
    expect(evaluateExpression('DATEADD("2026-01-01", 14, "days")')).toBe('2026-01-15');
  });

  it('returns original expression as fallback on invalid syntax', () => {
    expect(evaluateExpression('{{ invalid +++ syntax }}')).toBe('{{ invalid +++ syntax }}');
  });
});
