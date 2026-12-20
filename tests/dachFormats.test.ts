// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { GaebParser } from '../features/industry-interfaces/gaeb/gaebParser';
import { GaebValidator } from '../features/industry-interfaces/gaeb/gaebValidator';
import { DatanormReader } from '../features/industry-interfaces/datanorm/datanormReader';
import {
  DatanormCalculationEngine,
  DEFAULT_DISCOUNT_TIERS,
  DEFAULT_TEUERUNGS_MATRIX
} from '../features/industry-interfaces/datanorm/datanormCalculationEngine';
import { ZugferdBuilder } from '../features/industry-interfaces/zugferd/zugferdBuilder';
import { ZugferdValidator } from '../features/industry-interfaces/zugferd/zugferdValidator';
import { ZugferdInvoiceData } from '../features/industry-interfaces/zugferd/zugferdTypes';
import { GaebProjectDoc } from '../features/industry-interfaces/gaeb/gaebTypes';

const SAMPLE_GAEB_X83 = `<?xml version="1.0" encoding="UTF-8"?>
<GAEB xmlns="http://www.gaeb.de/GAEB_DA_XML/200407">
  <Award>
    <DP>83</DP>
    <Project Name="Neubau Kita Nord" No="PRJ-2026-01">
      <BoQ ID="BOQ_1">
        <BoQBody>
          <BoQCtgy ID="sec1">
            <LblBoQCtgy>01</LblBoQCtgy>
            <Text>Rohbauarbeiten</Text>
            <Item ID="i1">
              <OZ>01.01.0010</OZ>
              <OutlnText>Mauerwerk KS 24cm</OutlnText>
              <Qty>100</Qty>
              <QU>m²</QU>
              <UP>85.50</UP>
              <IT>8550.00</IT>
            </Item>
          </BoQCtgy>
        </BoQBody>
      </BoQ>
    </Project>
  </Award>
</GAEB>`;

const makeValidInvoice = (overrides: Partial<ZugferdInvoiceData> = {}): ZugferdInvoiceData => ({
  invoiceNumber: 'RE-2026-1001',
  typeCode: '380',
  issueDate: '2026-06-01',
  dueDate: '2026-06-15',
  currency: 'EUR',
  isReverseCharge13b: false,
  seller: {
    name: 'Muster Bau GmbH',
    street: 'Baustraße 12',
    zipCode: '10115',
    city: 'Berlin',
    country: 'DE',
    vatId: 'DE123456789',
    iban: 'DE89370400440532013000',
    bic: 'COBADEFFXXX'
  },
  buyer: {
    name: 'Stadtbauamt Mitte',
    street: 'Rathausplatz 1',
    zipCode: '10178',
    city: 'Berlin',
    country: 'DE',
    vatId: 'DE987654321'
  },
  lineItems: [
    { id: '1', name: 'Estrich verlegen', quantity: 50, unit: 'm²', unitPrice: 40, vatRate: 19, totalAmount: 2000 }
  ],
  totalNet: 2000,
  totalVat: 380,
  totalGross: 2380,
  payableAmount: 2380,
  ...overrides
});

describe('GAEB X83/X84 Parser, Exporter & Validator', () => {
  it('parses GAEB DA XML 3.2/3.3 faithfully, computes EFB 221 totals, and exports X84 XML', () => {
    const rawDoc = GaebParser.parseXml(SAMPLE_GAEB_X83);
    expect(rawDoc.projectName).toBe('Neubau Kita Nord');
    expect(rawDoc.projectNumber).toBe('PRJ-2026-01');
    expect(rawDoc.phase).toBe('83');
    expect(rawDoc.sections).toHaveLength(1);
    expect(rawDoc.sections[0].positions[0].oz).toBe('01.01.0010');
    expect(rawDoc.sections[0].positions[0].unitPrice).toBe(85.5);
    expect(rawDoc.sections[0].positions[0].totalPrice).toBe(8550);

    const calculated = GaebParser.parse(SAMPLE_GAEB_X83);
    expect(calculated.totals).toBeDefined();
    expect(calculated.totals!.totalPositionsCount).toBe(1);
    expect(calculated.totals!.grossTotal).toBeGreaterThan(calculated.totals!.netTotal);
    expect(calculated.sections[0].positions[0].efbCalculation).toBeDefined();

    const x84Xml = GaebParser.generateX84Xml(rawDoc);
    expect(x84Xml).toContain('<DP>84</DP>');
    expect(x84Xml).toContain('<OZ>01.01.0010</OZ>');
    expect(x84Xml).toContain('<UP>85.50</UP>');
    expect(x84Xml).toContain('<IT>8550.00</IT>');
  });

  it('detects duplicate OZ, non-standard units, missing offer prices, and auto-fixes them', () => {
    const badDoc: GaebProjectDoc = {
      projectNumber: '',
      projectName: 'Test LV',
      phase: '84',
      currency: 'EUR',
      sections: [
        {
          id: 's1',
          oz: '01',
          title: 'Erdarbeiten',
          positions: [
            {
              id: 'p1',
              oz: '01.01.0010',
              shortText: 'Aushub',
              quantity: 10,
              unit: 'qm',
              unitPrice: 50,
              totalPrice: 999 // wrong math
            },
            {
              id: 'p2',
              oz: '01.01.0010', // duplicate OZ
              shortText: 'Verfüllen Fabrikat: ___',
              longText: 'Typ: [...]',
              quantity: 5,
              unit: 'stk',
              unitPrice: 0, // missing price in phase 84
              totalPrice: 0
            }
          ]
        }
      ]
    };

    const report = GaebValidator.validate(badDoc);
    expect(report.isValid).toBe(false);
    expect(report.issues.some((i) => i.category === 'oz_structure' && i.severity === 'error')).toBe(true);
    expect(report.issues.some((i) => i.category === 'unit_standard')).toBe(true);
    expect(report.issues.some((i) => i.category === 'missing_price')).toBe(true);
    expect(report.issues.some((i) => i.category === 'calculation')).toBe(true);

    const fixed = GaebValidator.autoFixAll(badDoc);
    expect(fixed.projectNumber).toBe('PRJ-GAEB-AUTO');
    expect(fixed.sections[0].positions[0].unit).toBe('m²');
    expect(fixed.sections[0].positions[0].totalPrice).toBe(500);
    expect(fixed.sections[0].positions[1].unit).toBe('Stk');
    expect(fixed.sections[0].positions[1].longText).not.toContain('[...]');
  });
});

describe('DATANORM 4.0/5.0 Reader & Calculation Engine', () => {
  it('parses A, B, P, RAB, WRG, and S records from DATANORM text', () => {
    const raw = [
      'A;N;ART-100;Kupferkabel NYM-J 3x1,5;120,00;m;03;WG-EL',
      'B;N;ART-100;Ring 100m VDE-geprüft',
      'P;N;ART-100;135,50',
      'RAB;03;Elektro Spezial;30;5;0;0;0;0;0;0;0;0',
      'WRG;WG-EL;Elektrotechnik;03',
      'S;TZ-CU;Kupferzuschlag;12,5'
    ].join('\n');

    const pkg = DatanormReader.parseFullPackage(raw);
    expect(pkg.stats.articlesCount).toBe(1);
    expect(pkg.articles[0].articleNumber).toBe('ART-100');
    expect(pkg.articles[0].priceGross).toBe(135.5);
    expect(pkg.articles[0].text2).toContain('VDE-geprüft');
    expect(pkg.articles[0].teuerungGroup).toBe('TZ-CU');
    expect(pkg.discountGroups[0].groupCode).toBe('03');
    expect(pkg.teuerungsSurcharges[0].percentage).toBe(12.5);
  });

  it('computes compound multi-tier discounts, escalation surcharges, and selling prices', () => {
    const compound = DatanormCalculationEngine.calculateCompoundDiscount([30, 10, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(compound.discountMultiplier).toBeCloseTo(0.63, 4);
    expect(compound.combinedDiscountPercent).toBe(37);

    const tierMap = Object.fromEntries(DEFAULT_DISCOUNT_TIERS.map((d) => [d.groupCode, d]));
    const tzMap = Object.fromEntries(DEFAULT_TEUERUNGS_MATRIX.map((t) => [t.code, t]));

    const calc = DatanormCalculationEngine.calculatePosition(
      {
        articleNumber: 'CU-01',
        matchcode: 'Kupferrohr',
        text1: 'Kupferrohr 15mm',
        priceGross: 100,
        unit: 'm',
        discountGroup: '01',
        productGroup: 'WG-01',
        teuerungGroup: 'TZ-CU'
      },
      10,
      tierMap,
      tzMap,
      25
    );

    expect(calc.priceNetPurchasing).toBeLessThan(100);
    expect(calc.teuerungPercent).toBe(14.5);
    expect(calc.effectivePurchasingCost).toBeGreaterThan(calc.priceNetPurchasing);
    expect(calc.totalPriceSellingNet).toBeCloseTo(calc.unitPriceSellingNet * 10, 2);
  });
});

describe('ZUGFeRD 2.2 / XRechnung Builder & EN 16931 Validator', () => {
  it('validates B2G Leitweg-ID for Federal ZRE (99) and State OZG-RE portals', () => {
    const bund = ZugferdValidator.validateLeitwegId('991-12345-67');
    expect(bund.isValid).toBe(true);
    expect(bund.portalType).toBe('ZRE');

    const bremen = ZugferdValidator.validateLeitwegId('04011000-12345-67');
    expect(bremen.isValid).toBe(true);
    expect(bremen.portalType).toBe('OZG_RE');
    expect(bremen.jurisdiction).toBe('Bremen');

    const invalid = ZugferdValidator.validateLeitwegId('88-12345-XX');
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('validates compliant invoices and flags §13b UStG reverse-charge violations + autoFixInvoice', () => {
    const validReport = ZugferdValidator.validateInvoice(makeValidInvoice(), 'COMFORT');
    expect(validReport.isValid).toBe(true);
    expect(validReport.score).toBe(100);

    const broken13b = makeValidInvoice({
      isReverseCharge13b: true,
      reverseChargeNote: '',
      totalVat: 380,
      totalGross: 2380
    });
    const brokenReport = ZugferdValidator.validateInvoice(broken13b, 'COMFORT');
    expect(brokenReport.isValid).toBe(false);
    expect(brokenReport.is13bCompliant).toBe(false);
    expect(brokenReport.issues.some((i) => i.code === 'BR-13B-01')).toBe(true);
    expect(brokenReport.issues.some((i) => i.code === 'BR-13B-02')).toBe(true);

    const fixed = ZugferdValidator.autoFixInvoice(broken13b);
    const fixedReport = ZugferdValidator.validateInvoice(fixed, 'COMFORT');
    expect(fixed.totalVat).toBe(0);
    expect(fixed.totalGross).toBe(2000);
    expect(fixedReport.isValid).toBe(true);
    expect(fixedReport.is13bCompliant).toBe(true);
  });

  it('builds valid Factur-X / XRechnung CII XML with UNECE unit codes and XML escaping', () => {
    const inv = makeValidInvoice({
      buyer: { ...makeValidInvoice().buyer, name: 'Bau & Co <Nord>', buyerReference: '991-12345-67' },
      isReverseCharge13b: true,
      totalVat: 0,
      totalGross: 2000,
      reverseChargeNote: 'Steuerschuldnerschaft des Leistungsempfängers gemäß § 13b UStG'
    });

    const xml = ZugferdBuilder.buildFacturXXml(inv, 'XRECHNUNG');
    expect(xml).toContain('urn:cen.eu:en16931:2017#compliant#urn:xoev-de:kosit:standard:xrechnung_2.2');
    expect(xml).toContain('<ram:BuyerReference>991-12345-67</ram:BuyerReference>');
    expect(xml).toContain('Bau &amp; Co &lt;Nord&gt;');
    expect(xml).toContain('unitCode="MTK"'); // m² -> MTK
    expect(xml).toContain('<ram:ExemptionReasonCode>VATEX-EU-AE</ram:ExemptionReasonCode>');
  });
});
