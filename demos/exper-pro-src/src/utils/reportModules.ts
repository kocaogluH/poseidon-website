import type {
  ExpertiseReport,
  PackageType,
  ReportModuleKey,
  ReportModuleSelection,
  TestReportSettings,
  VehicleInfo,
} from '../types/ekspertiz';
import {
  isQueryDocumentsEnabledForReport,
} from './queryDocumentsEngine';
import {
  isServiceScanEnabledForReport,
} from './serviceScanEngine';
import {
  isTestReportsEnabledForReport,
} from './testReportsEngine';

export function computeVerificationCode(vehicle: VehicleInfo): string {
  const seed = `PSDN|${vehicle.serialNo ?? 6869}|${vehicle.plate}|${vehicle.vin}|${vehicle.date}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < seed.length; i++) {
    const c = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 4);
  const part2 = (h2 >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 4);
  return `${part1}${part2}`;
}

export const REPORT_MODULE_META: { key: ReportModuleKey; label: string }[] = [
  { key: 'kapak', label: 'Kapak' },
  { key: 'kaportaBoya', label: 'Kaporta & Boya' },
  { key: 'airbagGuvenlik', label: 'Airbag & Güvenlik' },
  { key: 'mekanikKontrol', label: 'Mekanik Kontrol' },
  { key: 'testRaporlari', label: 'Test Raporları' },
  { key: 'servisScan', label: 'Servis Scan' },
  { key: 'sorguBelgeleri', label: 'Sorgu Belgeleri' },
  { key: 'fotograflar', label: 'Fotoğraflar' },
  { key: 'belgeEkleri', label: 'Belge Ekleri' },
];

export function getDefaultModuleSelectionForPackage(
  packageType: PackageType,
  settings: TestReportSettings
): ReportModuleSelection {
  const isOnlyBody = packageType === 'Sadece Kaporta';
  const isOnlyMech = packageType === 'Sadece Motor-Mekanik';

  return {
    kapak: true,
    kaportaBoya: !isOnlyMech,
    airbagGuvenlik: !isOnlyMech,
    mekanikKontrol: !isOnlyBody,
    testRaporlari: settings.packageDefaults[packageType] ?? !isOnlyBody,
    servisScan:
      (settings.serviceScanPackageDefaults?.[packageType] ?? !isOnlyBody),
    sorguBelgeleri:
      (settings.queryDocsPackageDefaults?.[packageType] ?? false),
    fotograflar: true,
    belgeEkleri: true,
  };
}

export function resolveReportModuleSelection(
  report: ExpertiseReport,
  settings: TestReportSettings
): ReportModuleSelection {
  const pkgDefaults = getDefaultModuleSelectionForPackage(
    report.vehicle.packageType,
    settings
  );
  const saved = report.moduleSelection ?? {};

  return {
    kapak: saved.kapak ?? pkgDefaults.kapak,
    kaportaBoya: saved.kaportaBoya ?? pkgDefaults.kaportaBoya,
    airbagGuvenlik: saved.airbagGuvenlik ?? pkgDefaults.airbagGuvenlik,
    mekanikKontrol: saved.mekanikKontrol ?? pkgDefaults.mekanikKontrol,
    testRaporlari:
      saved.testRaporlari ?? isTestReportsEnabledForReport(report, settings),
    servisScan:
      saved.servisScan ?? isServiceScanEnabledForReport(report, settings),
    sorguBelgeleri:
      saved.sorguBelgeleri ?? isQueryDocumentsEnabledForReport(report, settings),
    fotograflar: saved.fotograflar ?? pkgDefaults.fotograflar,
    belgeEkleri: saved.belgeEkleri ?? pkgDefaults.belgeEkleri,
  };
}
