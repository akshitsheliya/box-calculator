/**
 * Corrugated Box Packaging Math & Costing Utilities
 */

export const BASE_FACTOR_DIVISOR = 1550000;

export function roundTo(value, decimals = 2) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const factor = 10 ** decimals;
  return Math.round((num + Number.EPSILON) * factor) / factor;
}

/**
 * Section 1: Box Sheet Size Calculation (MM & Inches)
 * - Base Cutting (MM) = (L + P) * 2 + Pasting
 * - Total Cutting (MM) = Base Cutting * (ups / 2)  [Ups 2 -> 1x, Ups 4 -> 2x, Ups 6 -> 3x]
 * - Decel (MM) = (U - P - Pasting) + U
 * - Inches = MM / 25.4
 */
export function calculateSheetSize({
  lengthMm = 74,
  widthMm = 74,
  heightMm = 381,
  pastingMm = 25,
  ups = 2,
}) {
  const L = Number(lengthMm) || 0;
  const P = Number(widthMm) || 0;
  const U = Number(heightMm) || 0;
  const pasting = Number(pastingMm) || 0;
  const selectedUps = [2, 4, 6].includes(Number(ups)) ? Number(ups) : 2;

  const baseCuttingMm = (L + P) * 2 + pasting;
  const upsMultiplier = selectedUps === 2 ? 1 : selectedUps === 4 ? 2 : 3;
  const totalCuttingMm = baseCuttingMm * upsMultiplier;

  const decelMm = U - P - pasting + U;

  const decelInches = decelMm / 25.4;
  const cuttingInches = totalCuttingMm / 25.4;

  return {
    baseCuttingMm: roundTo(baseCuttingMm, 2),
    totalCuttingMm: roundTo(totalCuttingMm, 2),
    decelMm: roundTo(decelMm, 2),
    decelInches: roundTo(decelInches, 5),
    cuttingInches: roundTo(cuttingInches, 5),
    ups: selectedUps,
  };
}

/**
 * Section 2: Box Rate Calculation
 * - Area (Sq. Inch) = Decel Rate * Cutting Rate
 * - Total GSM = Liner + TP + P
 * - Multiply = Area * Total GSM
 * - Base Factor = Multiply / 15,50,000
 * - Total Rate Sum = Rate + Conversion + Profit
 * - Total Sheet Rate = Base Factor * Total Rate Sum
 * - 1 Box Final Price = Total Sheet Rate / Selected Ups
 */
export function calculateBoxRate({
  decelRateIn = 21,
  cuttingRateIn = 24,
  linerGsm = 140,
  tpGsm = 100,
  pGsm = 120,
  rate = 43,
  conversion = 4,
  profit = 4,
  ups = 2,
}) {
  const dIn = Number(decelRateIn) || 0;
  const cIn = Number(cuttingRateIn) || 0;
  const areaSqIn = dIn * cIn;

  const liner = Number(linerGsm) || 0;
  const tp = Number(tpGsm) || 0;
  const p = Number(pGsm) || 0;
  const totalGsm = liner + tp + p;

  const multiplyValue = areaSqIn * totalGsm;
  const baseFactor = multiplyValue / BASE_FACTOR_DIVISOR;

  const baseRate = Number(rate) || 0;
  const convRate = Number(conversion) || 0;
  const profitRate = Number(profit) || 0;
  const totalRateSum = baseRate + convRate + profitRate;

  const totalSheetRate = baseFactor * totalRateSum;
  const selectedUps = Number(ups) > 0 ? Number(ups) : 2;
  const boxFinalPrice = totalSheetRate / selectedUps;

  return {
    areaSqIn: roundTo(areaSqIn, 4),
    totalGsm: roundTo(totalGsm, 2),
    multiplyValue: roundTo(multiplyValue, 2),
    baseFactor: roundTo(baseFactor, 6),
    totalRateSum: roundTo(totalRateSum, 2),
    totalSheetRate: roundTo(totalSheetRate, 6),
    boxFinalPrice: roundTo(boxFinalPrice, 5),
    ups: selectedUps,
  };
}

/**
 * Unified helper for modal/quick-job compatibility
 */
export const FLUTE_TAKEUP_FACTORS = {
  A: 1.55,
  B: 1.35,
  C: 1.45,
  E: 1.27,
  F: 1.25,
};

export function calculateBoxMetrics(input) {
  const {
    length = 74,
    width = 74,
    height = 381,
    pasting = 25,
    ups = 2,
    linerGsm = 140,
    tpGsm = 100,
    pGsm = 120,
    rate = 43,
    conversion = 4,
    profit = 4,
    quantity = 1000,
  } = input;

  const sheet = calculateSheetSize({
    lengthMm: length,
    widthMm: width,
    heightMm: height,
    pastingMm: pasting,
    ups,
  });

  const rateCalc = calculateBoxRate({
    decelRateIn: input.decelRateIn ?? sheet.decelInches,
    cuttingRateIn: input.cuttingRateIn ?? sheet.cuttingInches,
    linerGsm,
    tpGsm,
    pGsm,
    rate,
    conversion,
    profit,
    ups: input.rateUps ?? ups,
  });

  const qty = Math.max(0, Number(quantity) || 0);
  const unitRate = roundTo(rateCalc.boxFinalPrice, 2);

  return {
    sheetSizeMm: {
      decel: sheet.decelMm,
      cutting: sheet.totalCuttingMm,
      baseCutting: sheet.baseCuttingMm,
    },
    sheetSizeIn: {
      deckle: roundTo(sheet.decelInches, 2),
      cuttingLength: roundTo(sheet.cuttingInches, 2),
      decelExact: sheet.decelInches,
      cuttingExact: sheet.cuttingInches,
    },
    area: {
      sqIn: rateCalc.areaSqIn,
      sqFt: roundTo(rateCalc.areaSqIn / 144, 3),
      sqM: roundTo(rateCalc.areaSqIn / 1550.0031, 4),
    },
    weight: {
      effectiveGsm: rateCalc.totalGsm,
      baseFactor: rateCalc.baseFactor,
      multiplyValue: rateCalc.multiplyValue,
    },
    costing: {
      totalRateSum: rateCalc.totalRateSum,
      totalSheetRate: rateCalc.totalSheetRate,
      boxFinalPrice: rateCalc.boxFinalPrice,
      unitRate,
      totalOrderAmount: roundTo(rateCalc.boxFinalPrice * qty, 2),
    },
  };
}

export function formatCurrency(amount, currency = 'INR', decimals = 2) {
  const num = Number(amount) || 0;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  } catch {
    return `₹${num.toFixed(decimals)}`;
  }
}
