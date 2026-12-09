import type {
  DtcSuggestion,
  ExpertiseReport,
  PackageType,
  ServiceScanData,
  ServiceScanSystem,
  TestReportSettings,
  VehicleInfo,
} from '../types/ekspertiz';

export const DEFAULT_SERVICE_SCAN_PACKAGE_DEFAULTS: Record<PackageType, boolean> = {
  'Tam Ekspertiz': true,
  'Sadece Motor-Mekanik': true,
  'Sadece Kaporta': false,
  'Full Ekspertiz': true,
  'Standart Paket': true,
  'VIP Gold Paket': true,
};

export const DEFAULT_DTC_SUGGESTIONS: DtcSuggestion[] = [
  {
    code: 'B2282',
    description: 'Kilometre sayacı (odometre) kurcalama / tutarsızlık uyarısı',
    defaultCondition: 'Aktif / Kalıcı',
  },
  {
    code: 'P1C5C',
    description: 'Motor kontrol ünitesi iletişim / sensör arızası',
    defaultCondition: 'Hafızada',
  },
  {
    code: 'U0100',
    description: 'ECM / PCM ile iletişim kaybı',
    defaultCondition: 'Aralıklı',
  },
  {
    code: 'U0155',
    description: 'Gösterge paneli (IPC) kontrol modülü ile iletişim kaybı',
    defaultCondition: 'Hafızada',
  },
  {
    code: 'B0001',
    description: 'Sürücü ön hava yastığı (SRS) devre direnci yüksek',
    defaultCondition: 'Aktif',
  },
  {
    code: 'P0300',
    description: 'Rastgele / çoklu silindir ateşleme hatası',
    defaultCondition: 'Hafızada',
  },
  {
    code: 'C0035',
    description: 'Sol ön tekerlek hız sensörü devre arızası',
    defaultCondition: 'Hafızada',
  },
];

export const COMMON_SYSTEM_NAMES: string[] = [
  'Gösterge paneli IC907',
  'Hava yastığı SRS',
  'İmmobilizer',
  'İklim kontrolü',
  'Direksiyon kolonu modülü',
  'Motor Kontrol Ünitesi (ECM/ECU)',
  'Şanzıman Kontrol Ünitesi (TCU)',
  'ABS / ESP Fren Modülü',
];

export function createEmptyServiceScanSystem(
  systemName = '',
  modelYearRange = ''
): ServiceScanSystem {
  return {
    id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    systemName,
    modelYearRange,
    faultCodes: [],
  };
}

export function createDefaultServiceScan(
  vehicle?: Partial<VehicleInfo>,
  defaultFacility = ''
): ServiceScanData {
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const datePart = vehicle?.date || now.toISOString().slice(0, 10);

  return {
    vehicleName: `${vehicle?.brand ?? ''} ${vehicle?.model ?? ''}`.trim(),
    plate: vehicle?.plate ?? '',
    engineCode: '',
    vin: vehicle?.vin ?? '',
    km: typeof vehicle?.km === 'number' ? vehicle.km : null,
    scanDateTime: `${datePart} ${timeStr}`,
    facility: defaultFacility,
    systems: [],
    currentOdometerKm: typeof vehicle?.km === 'number' ? vehicle.km : null,
    tripDistanceKm: null,
    mechanicName: vehicle?.expertName ?? '',
    signatureText: '',
  };
}

export function resolveServiceScanHeader(
  scan: ServiceScanData | undefined,
  vehicle: VehicleInfo,
  defaultFacility: string
) {
  const coverVehicleName = `${vehicle.brand} ${vehicle.model}`.trim();
  return {
    vehicleName: scan?.vehicleName !== undefined ? scan.vehicleName : coverVehicleName,
    plate: scan?.plate !== undefined ? scan.plate : vehicle.plate,
    engineCode: scan?.engineCode ?? '',
    vin: scan?.vin !== undefined ? scan.vin : vehicle.vin,
    km: scan?.km !== undefined ? scan.km : vehicle.km,
    scanDateTime: scan?.scanDateTime ?? `${vehicle.date}`,
    facility: scan?.facility !== undefined ? scan.facility : defaultFacility,
  };
}

export interface ServiceScanSummary {
  totalSystems: number;
  okSystems: number;
  faultySystems: number;
  totalFaultCodes: number;
}

export function calculateServiceScanSummary(scan?: ServiceScanData): ServiceScanSummary {
  const systems = scan?.systems ?? [];
  const totalSystems = systems.length;
  let okSystems = 0;
  let faultySystems = 0;
  let totalFaultCodes = 0;

  for (const sys of systems) {
    const count = sys.faultCodes?.length ?? 0;
    totalFaultCodes += count;
    if (count === 0) {
      okSystems += 1;
    } else {
      faultySystems += 1;
    }
  }

  return {
    totalSystems,
    okSystems,
    faultySystems,
    totalFaultCodes,
  };
}

export interface OdometerWarningResult {
  flagged: boolean;
  matchedItems: { systemName: string; code: string; description: string }[];
}

const KM_KEYWORDS = [
  'kilometre sayac',
  'kilometre',
  'odometre',
  'odometer',
  'km sayac',
  'sayaç',
  'mileage',
];

export function isOdometerRelatedFault(code: string, description: string): boolean {
  const normCode = code.trim().toUpperCase();
  const normDesc = description.trim().toLocaleLowerCase('tr-TR');
  if (normCode === 'B2282') return true;
  return KM_KEYWORDS.some((kw) => normDesc.includes(kw));
}

export function detectOdometerTamperWarning(scan?: ServiceScanData): OdometerWarningResult {
  const matchedItems: { systemName: string; code: string; description: string }[] = [];
  for (const sys of scan?.systems ?? []) {
    for (const fc of sys.faultCodes ?? []) {
      if (isOdometerRelatedFault(fc.code, fc.description)) {
        matchedItems.push({
          systemName: sys.systemName || 'Sistem',
          code: fc.code,
          description: fc.description,
        });
      }
    }
  }
  return {
    flagged: matchedItems.length > 0,
    matchedItems,
  };
}

export function isServiceScanEnabledForReport(
  report: Pick<ExpertiseReport, 'vehicle' | 'serviceScan'>,
  settings: TestReportSettings
): boolean {
  if (typeof report.serviceScan?.enabled === 'boolean') {
    return report.serviceScan.enabled;
  }
  const map = settings.serviceScanPackageDefaults ?? DEFAULT_SERVICE_SCAN_PACKAGE_DEFAULTS;
  return map[report.vehicle.packageType] ?? true;
}

export function hasServiceScanContent(scan?: ServiceScanData): boolean {
  if (!scan) return false;
  return (
    (scan.systems?.length ?? 0) > 0 ||
    Boolean(scan.engineCode?.trim()) ||
    typeof scan.currentOdometerKm === 'number' ||
    typeof scan.tripDistanceKm === 'number' ||
    Boolean(scan.mechanicName?.trim())
  );
}
