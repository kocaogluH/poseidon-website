import type {
  DamageQueryData,
  ExpertiseReport,
  KmConsistencyLevel,
  KmQueryRecord,
  PackageType,
  QueryDocumentsData,
  TestReportSettings,
  VehicleInfo,
} from '../types/ekspertiz';
import { detectOdometerTamperWarning } from './serviceScanEngine';

export const DEFAULT_QUERY_DOCS_PACKAGE_DEFAULTS: Record<PackageType, boolean> = {
  'Tam Ekspertiz': false,
  'Sadece Motor-Mekanik': false,
  'Sadece Kaporta': false,
  'Full Ekspertiz': false,
  'Standart Paket': false,
  'VIP Gold Paket': false,
};

export const COMMON_DAMAGE_REASONS: string[] = [
  'ERP-Çarpma',
  'ERP-Çarpışma',
  'ERP-Park Halinde Çarpma',
  'ERP-Dolu / Doğal Afet',
  'ERP-Cam Hasarı',
  'KTT-Çarpışma',
];

export function createDefaultQueryDocuments(vehicle?: Partial<VehicleInfo>): QueryDocumentsData {
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const datePart = vehicle?.date || now.toISOString().slice(0, 10);

  return {
    showKmAnalysisInReport: true,
    damageQuery: {
      brandModel: `${vehicle?.brand ?? ''} ${vehicle?.model ?? ''}`.trim(),
      vin: vehicle?.vin ?? '',
      queryDateTime: `${datePart} ${timeStr}`,
      records: [],
    },
    kmQueryRecords: [],
  };
}

export function calculateDamageSummary(damageQuery?: DamageQueryData): {
  count: number;
  totalAmount: number;
} {
  const records = damageQuery?.records ?? [];
  const totalAmount = records.reduce(
    (sum, r) => sum + (typeof r.amount === 'number' && Number.isFinite(r.amount) ? r.amount : 0),
    0
  );
  return {
    count: records.length,
    totalAmount,
  };
}

/**
 * Parses YYYY-MM-DD, DD.MM.YYYY, or DD/MM/YYYY to a comparable timestamp (ms).
 */
export function parseSortableDate(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return Number.MAX_SAFE_INTEGER;

  // DD.MM.YYYY or DD/MM/YYYY
  const trMatch = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(trimmed);
  if (trMatch) {
    const [, d, m, y] = trMatch;
    return new Date(Number(y), Number(m) - 1, Number(d)).getTime();
  }

  // YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return new Date(Number(y), Number(m) - 1, Number(d)).getTime();
  }

  const parsed = Date.parse(trimmed);
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}

export function sortKmQueryRecords(records: KmQueryRecord[]): KmQueryRecord[] {
  return [...records].sort((a, b) => parseSortableDate(a.date) - parseSortableDate(b.date));
}

export interface KmCheckItem {
  id: string;
  label: string;
  triggered: boolean;
  severity: 'none' | 'warning' | 'danger';
  detail: string;
}

export interface KmConsistencyAnalysis {
  level: KmConsistencyLevel;
  summaryText: string;
  checks: KmCheckItem[];
}

export function analyzeKmConsistency(
  report: Pick<ExpertiseReport, 'vehicle' | 'serviceScan' | 'queryDocuments'>,
  settings: TestReportSettings,
  referenceYear = new Date().getFullYear()
): KmConsistencyAnalysis {
  const diffThreshold = settings.odometerDiffThresholdKm ?? 1000;
  const annualLimit = settings.annualKmLimit ?? 60000;

  const sortedKm = sortKmQueryRecords(report.queryDocuments?.kmQueryRecords ?? []).filter(
    (r) => typeof r.km === 'number' && Number.isFinite(r.km)
  );

  // 1. KM sorgusu kayıtları tarihe göre azalıyor mu?
  let decreasingPair: { prev: KmQueryRecord; next: KmQueryRecord } | null = null;
  for (let i = 1; i < sortedKm.length; i++) {
    const prev = sortedKm[i - 1];
    const curr = sortedKm[i];
    if ((curr.km as number) < (prev.km as number)) {
      decreasingPair = { prev, next: curr };
      break;
    }
  }

  const check1: KmCheckItem = {
    id: 'km_decreasing',
    label: 'KM sorgusu kayıtları tarihe göre azalıyor mu?',
    triggered: Boolean(decreasingPair),
    severity: decreasingPair ? 'danger' : 'none',
    detail: decreasingPair
      ? `${decreasingPair.prev.date} (${decreasingPair.prev.km?.toLocaleString('tr-TR')} km) sonrası ${decreasingPair.next.date} (${decreasingPair.next.km?.toLocaleString('tr-TR')} km) kaydında düşüş görülüyor.`
      : sortedKm.length < 2
        ? 'Karşılaştırma için en az 2 KM kaydı gerekli.'
        : 'Kayıtlar tarih sırasına göre artan/sabit seyrediyor.',
  };

  // 2. Kapaktaki araç km değeri, son KM sorgusu kaydından düşük mü?
  const lastKmRecord = sortedKm.length > 0 ? sortedKm[sortedKm.length - 1] : null;
  const coverBelowLast =
    lastKmRecord !== null &&
    typeof lastKmRecord.km === 'number' &&
    report.vehicle.km < lastKmRecord.km;

  const check2: KmCheckItem = {
    id: 'cover_below_last',
    label: 'Kapaktaki araç KM değeri, son KM sorgusu kaydından düşük mü?',
    triggered: coverBelowLast,
    severity: coverBelowLast ? 'danger' : 'none',
    detail:
      lastKmRecord === null
        ? 'KM sorgusu kaydı bulunmuyor.'
        : coverBelowLast
          ? `Kapaktaki KM (${report.vehicle.km.toLocaleString('tr-TR')} km), son sorgu kaydından (${lastKmRecord.km?.toLocaleString('tr-TR')} km) düşük.`
          : `Kapaktaki KM (${report.vehicle.km.toLocaleString('tr-TR')} km), son sorgu kaydıyla (${lastKmRecord.km?.toLocaleString('tr-TR')} km) uyumlu.`,
  };

  // 3. Servis Scan odometre okuması ile kapak km değeri arasında belirgin fark var mı?
  const scanOdo = report.serviceScan?.currentOdometerKm;
  const odoDiff =
    typeof scanOdo === 'number' && Number.isFinite(scanOdo)
      ? Math.abs(scanOdo - report.vehicle.km)
      : null;
  const odoTriggered = odoDiff !== null && odoDiff > diffThreshold;

  const check3: KmCheckItem = {
    id: 'odometer_cover_diff',
    label: `Servis Scan odometre ile kapak KM farkı (${diffThreshold.toLocaleString('tr-TR')} km üstü)`,
    triggered: odoTriggered,
    severity: odoTriggered ? 'warning' : 'none',
    detail:
      odoDiff === null
        ? 'Servis Scan odometre okuması girilmemiş.'
        : odoTriggered
          ? `Odometre (${scanOdo?.toLocaleString('tr-TR')} km) ile kapak KM (${report.vehicle.km.toLocaleString('tr-TR')} km) arasında ${odoDiff.toLocaleString('tr-TR')} km fark var.`
          : `Odometre ile kapak KM arasındaki fark (${odoDiff.toLocaleString('tr-TR')} km) eşik içinde.`,
  };

  // 4. Servis Scan hata kodlarında kilometre sayacı ile ilgili bir kod var mı?
  const kmFault = detectOdometerTamperWarning(report.serviceScan);
  const check4: KmCheckItem = {
    id: 'service_scan_km_fault',
    label: 'Servis Scan hata kodlarında kilometre sayacı uyarısı var mı?',
    triggered: kmFault.flagged,
    severity: kmFault.flagged ? 'danger' : 'none',
    detail: kmFault.flagged
      ? `İlgili hata kodu tespit edildi: ${kmFault.matchedItems.map((m) => m.code).join(', ')}.`
      : 'Kilometre sayacı ile ilgili hata kodu tespit edilmedi.',
  };

  // 5. Yıllık ortalama km, ayarlanabilir üst sınırı (varsayılan 60.000 km/yıl) aşıyor mu?
  const ageYears = Math.max(1, referenceYear - (report.vehicle.year || referenceYear));
  const annualAvg = Math.round(report.vehicle.km / ageYears);
  const annualExceeded = annualAvg > annualLimit;

  const check5: KmCheckItem = {
    id: 'annual_avg_limit',
    label: `Yıllık ortalama KM (${annualLimit.toLocaleString('tr-TR')} km/yıl üstü)`,
    triggered: annualExceeded,
    severity: annualExceeded ? 'warning' : 'none',
    detail: annualExceeded
      ? `Yıllık ortalama yaklaşık ${annualAvg.toLocaleString('tr-TR')} km/yıl; belirlenen ${annualLimit.toLocaleString('tr-TR')} km/yıl sınırını aşıyor.`
      : `Yıllık ortalama yaklaşık ${annualAvg.toLocaleString('tr-TR')} km/yıl (sınır içinde).`,
  };

  const checks = [check1, check2, check3, check4, check5];
  const dangerCount = checks.filter((c) => c.triggered && c.severity === 'danger').length;
  const warningCount = checks.filter((c) => c.triggered && c.severity === 'warning').length;

  let level: KmConsistencyLevel = 'Tutarlı';
  let summaryText =
    'Mevcut kayıtlar ve ölçümler arasında kilometre tutarsızlığına işaret eden bir bulguya rastlanmamıştır.';

  if (dangerCount > 0 || warningCount >= 2) {
    level = 'Tutarsızlık olasılığı';
    summaryText =
      'Kayıtlar veya kontrol ünitesi verileri arasında kilometre tutarsızlığı olasılığı gözlenmektedir; yetkili servis/muayene kayıtlarıyla detaylı doğrulama önerilir.';
  } else if (warningCount === 1) {
    level = 'İnceleme gerekli';
    summaryText =
      'Kilometre verilerinde dikkat çekici bir sapma/yoğun kullanım tespit edilmiştir; ek inceleme gerekli görülmektedir.';
  }

  return {
    level,
    summaryText,
    checks,
  };
}

export function isQueryDocumentsEnabledForReport(
  report: Pick<ExpertiseReport, 'vehicle' | 'queryDocuments'>,
  settings: TestReportSettings
): boolean {
  if (typeof report.queryDocuments?.enabled === 'boolean') {
    return report.queryDocuments.enabled;
  }
  const map = settings.queryDocsPackageDefaults ?? DEFAULT_QUERY_DOCS_PACKAGE_DEFAULTS;
  return map[report.vehicle.packageType] ?? false;
}

export function hasQueryDocumentsContent(data?: QueryDocumentsData): boolean {
  if (!data) return false;
  return (
    (data.damageQuery?.records?.length ?? 0) > 0 ||
    (data.kmQueryRecords?.length ?? 0) > 0 ||
    Boolean(data.damageQuery?.queryDateTime?.trim()) ||
    Boolean(data.showKmAnalysisInReport)
  );
}
