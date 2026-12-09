import type {
  AxleStatus,
  BrakeDiffStatus,
  BrakeMetricStatus,
  ExpertiseReport,
  PackageType,
  SuspensionStatus,
  TestReportSettings,
  TestReportsData,
} from '../types/ekspertiz';

export const PACKAGE_TYPES: PackageType[] = [
  'Tam Ekspertiz',
  'Sadece Motor-Mekanik',
  'Sadece Kaporta',
  'Full Ekspertiz',
  'Standart Paket',
  'VIP Gold Paket',
];

export const DEFAULT_TEST_REPORT_SETTINGS: TestReportSettings = {
  axleUnit: 'mm',
  axleThresholds: {
    okMax: 7,
    normalMax: 12,
  },
  brakeDiffMax: 30,
  brakeEfficiencyMin: null,
  brakeOvalityMax: null,
  suspensionThresholds: {
    goodMin: 60,
    fairMin: 40,
  },
  packageDefaults: {
    'Tam Ekspertiz': true,
    'Sadece Motor-Mekanik': true,
    'Sadece Kaporta': false,
    'Full Ekspertiz': true,
    'Standart Paket': true,
    'VIP Gold Paket': true,
  },
  serviceScanPackageDefaults: {
    'Tam Ekspertiz': true,
    'Sadece Motor-Mekanik': true,
    'Sadece Kaporta': false,
    'Full Ekspertiz': true,
    'Standart Paket': true,
    'VIP Gold Paket': true,
  },
  queryDocsPackageDefaults: {
    'Tam Ekspertiz': false,
    'Sadece Motor-Mekanik': false,
    'Sadece Kaporta': false,
    'Full Ekspertiz': false,
    'Standart Paket': false,
    'VIP Gold Paket': false,
  },
  showDamageAmountsInReport: false,
  odometerDiffThresholdKm: 1000,
  annualKmLimit: 60000,
};

export function createEmptyTestReports(): TestReportsData {
  return {
    axle: {},
    brake: {
      efficiency: {},
      efficiencyStatus: {},
      ovality: {},
      ovalityStatus: {},
    },
    suspension: {},
    charts: {},
  };
}

export function isTestReportsEnabledForReport(
  report: Pick<ExpertiseReport, 'vehicle' | 'testReports'>,
  settings: TestReportSettings
): boolean {
  if (typeof report.testReports?.enabled === 'boolean') {
    return report.testReports.enabled;
  }
  return settings.packageDefaults[report.vehicle.packageType] ?? true;
}

export function isValidNumber(val: number | null | undefined): val is number {
  return typeof val === 'number' && !Number.isNaN(val) && Number.isFinite(val);
}

/**
 * Ek-1 Dingil Eşik Motoru:
 * 0–7 Uygun, 7–12 Normal, 12–100 Kontrol
 */
export function evaluateAxleStatus(
  value: number | null | undefined,
  settings: TestReportSettings = DEFAULT_TEST_REPORT_SETTINGS
): AxleStatus | null {
  if (!isValidNumber(value)) return null;
  if (value <= settings.axleThresholds.okMax) return 'Uygun';
  if (value <= settings.axleThresholds.normalMax) return 'Normal';
  return 'Kontrol';
}

/**
 * Fren Farkı % = (büyük değer - küçük değer) / büyük değer * 100
 */
export function calculateBrakeDiffPercent(
  a: number | null | undefined,
  b: number | null | undefined
): number | null {
  if (!isValidNumber(a) || !isValidNumber(b)) return null;
  const max = Math.max(a, b);
  const min = Math.min(a, b);
  if (max <= 0) return 0;
  return ((max - min) / max) * 100;
}

/**
 * Fren Farkı Durumu: 0–30 Uygun, 30–100 Kontrol
 */
export function evaluateBrakeDiffStatus(
  diffPercent: number | null | undefined,
  settings: TestReportSettings = DEFAULT_TEST_REPORT_SETTINGS
): BrakeDiffStatus | null {
  if (!isValidNumber(diffPercent)) return null;
  return diffPercent <= settings.brakeDiffMax ? 'Uygun' : 'Kontrol';
}

/**
 * Verimlilik % ve Eğrilik % için Normal / Kontrol çözümü:
 * Elle seçilen değer varsa önceliklidir; yoksa ayarlardaki eşik tanımlıysa otomatik hesaplanır.
 */
export function resolveBrakeMetricStatus(
  value: number | null | undefined,
  threshold: number | null | undefined,
  manualStatus: BrakeMetricStatus | undefined,
  mode: 'min' | 'max'
): BrakeMetricStatus | undefined {
  if (manualStatus) return manualStatus;
  if (!isValidNumber(value) || !isValidNumber(threshold)) return undefined;
  if (mode === 'min') {
    return value >= threshold ? 'Normal' : 'Kontrol';
  }
  return value <= threshold ? 'Normal' : 'Kontrol';
}

/**
 * Süspansiyon Farkı = |sol - sağ|
 */
export function calculateSuspensionDiff(
  a: number | null | undefined,
  b: number | null | undefined
): number | null {
  if (!isValidNumber(a) || !isValidNumber(b)) return null;
  return Math.abs(a - b);
}

/**
 * Süspansiyon Durumu:
 * Varsayılan: 60 ve üzeri İyi, 40–59 Orta, 40 altı Zayıf
 */
export function evaluateSuspensionStatus(
  pct: number | null | undefined,
  settings: TestReportSettings = DEFAULT_TEST_REPORT_SETTINGS
): SuspensionStatus | null {
  if (!isValidNumber(pct)) return null;
  if (pct >= settings.suspensionThresholds.goodMin) return 'İyi';
  if (pct >= settings.suspensionThresholds.fairMin) return 'Orta';
  return 'Zayıf';
}

export function hasAxleData(data?: TestReportsData): boolean {
  if (!data?.axle) return false;
  return isValidNumber(data.axle.front) || isValidNumber(data.axle.rear);
}

export function hasBrakeData(data?: TestReportsData): boolean {
  if (!data?.brake) return false;
  const b = data.brake;
  const hasForces =
    isValidNumber(b.frontLeftKn) ||
    isValidNumber(b.frontRightKn) ||
    isValidNumber(b.rearLeftKn) ||
    isValidNumber(b.rearRightKn) ||
    isValidNumber(b.handbrakeLeftKn) ||
    isValidNumber(b.handbrakeRightKn);
  const hasEff =
    isValidNumber(b.efficiency?.fl) ||
    isValidNumber(b.efficiency?.fr) ||
    isValidNumber(b.efficiency?.rl) ||
    isValidNumber(b.efficiency?.rr) ||
    Boolean(
      b.efficiencyStatus?.fl ||
        b.efficiencyStatus?.fr ||
        b.efficiencyStatus?.rl ||
        b.efficiencyStatus?.rr
    );
  const hasOval =
    isValidNumber(b.ovality?.fl) ||
    isValidNumber(b.ovality?.fr) ||
    isValidNumber(b.ovality?.rl) ||
    isValidNumber(b.ovality?.rr) ||
    Boolean(
      b.ovalityStatus?.fl ||
        b.ovalityStatus?.fr ||
        b.ovalityStatus?.rl ||
        b.ovalityStatus?.rr
    );
  return hasForces || hasEff || hasOval;
}

export function hasSuspensionData(data?: TestReportsData): boolean {
  if (!data?.suspension) return false;
  const s = data.suspension;
  return (
    isValidNumber(s.frontLeftPct) ||
    isValidNumber(s.frontRightPct) ||
    isValidNumber(s.rearLeftPct) ||
    isValidNumber(s.rearRightPct)
  );
}

export function hasAnyTestCharts(data?: TestReportsData): boolean {
  if (!data?.charts) return false;
  const c = data.charts;
  return Boolean(
    c.frontBrakeChart ||
      c.rearBrakeChart ||
      c.suspensionFrontLeftChart ||
      c.suspensionFrontRightChart ||
      c.suspensionRearLeftChart ||
      c.suspensionRearRightChart
  );
}

export function hasAnyTestReportContent(data?: TestReportsData): boolean {
  return (
    hasAxleData(data) ||
    hasBrakeData(data) ||
    hasSuspensionData(data) ||
    hasAnyTestCharts(data)
  );
}

export function formatTrDecimal(val: number | null | undefined, decimals = 2): string {
  if (!isValidNumber(val)) return '—';
  return val.toLocaleString('tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatTrCompact(val: number | null | undefined, maxDecimals = 2): string {
  if (!isValidNumber(val)) return '—';
  return val.toLocaleString('tr-TR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}
