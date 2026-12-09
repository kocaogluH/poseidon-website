import React, { useState } from 'react';
import {
  AIRBAG_STATUS_META,
  CHASSIS_STATUS_META,
  type ChecklistCategory,
  type CompanyProfile,
  type ExpertiseReport,
  type PackageType,
  type ReportModuleKey,
  type TestReportSettings,
} from '../types/ekspertiz';
import {
  calculateScore,
  createDefaultAirbagItems,
  DEFAULT_COMPANY_PROFILE,
  mergeChassisItems,
} from '../data/mockReports';
import {
  DEFAULT_TEST_REPORT_SETTINGS,
  hasAnyTestReportContent,
  PACKAGE_TYPES,
} from '../utils/testReportsEngine';
import {
  detectOdometerTamperWarning,
  hasServiceScanContent,
} from '../utils/serviceScanEngine';
import { hasQueryDocumentsContent } from '../utils/queryDocumentsEngine';
import {
  chunkPhotosForPages,
  getPhotoGridLayout,
  resolveReportPhotoUrl,
  splitPhotosForReport,
} from '../utils/photoLayout';
import {
  computeVerificationCode,
  getDefaultModuleSelectionForPackage,
  REPORT_MODULE_META,
  resolveReportModuleSelection,
} from '../utils/reportModules';
import { A4ReportSheet } from './A4ReportSheet';
import { AirbagCabinSvg } from './AirbagPanel';
import { ThreeViewCarSvg } from './CarBodyDiagram';
import { QueryDocumentsReportSection } from './QueryDocumentsReportSection';
import { ServiceScanReportSection } from './ServiceScanReportSection';
import { TestReportsReportSection } from './TestReportsReportSection';
import {
  AlertTriangle,
  Award,
  Building2,
  CheckCircle2,
  FileText,
  Layers,
  Printer,
  QrCode,
  ShieldCheck,
  Star,
  XCircle,
} from 'lucide-react';

interface ReportPreviewProps {
  report: ExpertiseReport;
  testSettings?: TestReportSettings;
  companyProfile?: CompanyProfile;
  onUpdateReport: (patch: Partial<ExpertiseReport>) => void;
  onOpenCompanySettings?: () => void;
}

const CATEGORIES: ChecklistCategory[] = [
  'Motor & Mekanik',
  'Alt Takım & Süspansiyon',
  'Fren & Lastik',
  'Elektrik & Elektronik (OBD)',
  'İç Mekan & Donanım',
];

function formatTrDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

interface A4PageDescriptor {
  key: string;
  title: string;
  subtitle?: string;
  hideFooter?: boolean;
  render: () => React.ReactNode;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({
  report,
  testSettings = DEFAULT_TEST_REPORT_SETTINGS,
  companyProfile = DEFAULT_COMPANY_PROFILE,
  onUpdateReport,
  onOpenCompanySettings,
}) => {
  const [templateMode, setTemplateMode] = useState<'poseidon_a4' | 'digital_summary'>(
    'poseidon_a4'
  );
  const [orangeBorderMm, setOrangeBorderMm] = useState<number>(6);
  const [useLeftEdgeStrip, setUseLeftEdgeStrip] = useState<boolean>(true);
  const safeMarginMm = 5;
  const totalPaddingMm = orangeBorderMm + safeMarginMm;

  const score = calculateScore(report);
  const { vehicle } = report;
  const formattedDate = formatTrDate(vehicle.date);
  const verificationCode = computeVerificationCode(vehicle);
  const chassisItems = mergeChassisItems(report.chassisItems);
  const airbagItems = report.airbagItems?.length
    ? report.airbagItems
    : createDefaultAirbagItems();

  const modules = resolveReportModuleSelection(report, testSettings);

  const showTestReports =
    modules.testRaporlari && hasAnyTestReportContent(report.testReports);
  const showServiceScan =
    modules.servisScan && hasServiceScanContent(report.serviceScan);
  const showQueryDocs =
    modules.sorguBelgeleri && hasQueryDocumentsContent(report.queryDocuments);

  const kmWarning = showServiceScan
    ? detectOdometerTamperWarning(report.serviceScan)
    : { flagged: false, matchedItems: [] };

  const { galleryPhotos, documentPhotos } = splitPhotosForReport(report.photos);
  const photoPages = modules.fotograflar ? chunkPhotosForPages(galleryPhotos, 6) : [];
  const docPages = modules.belgeEkleri ? documentPhotos : [];

  const dynoRatio =
    vehicle.enginePowerHp > 0
      ? Math.round((vehicle.dynoMeasuredHp / vehicle.enginePowerHp) * 100)
      : 0;

  const motorRating =
    report.motorRating ?? Math.max(1, Math.min(5, Math.round(dynoRatio / 20)));

  const flaggedItems = report.checklist.filter(
    (item) => item.status === 'warning' || item.status === 'fault'
  );

  const handlePrint = () => {
    window.print();
  };

  const handlePackageChange = (nextPkg: PackageType) => {
    const defaults = getDefaultModuleSelectionForPackage(nextPkg, testSettings);
    onUpdateReport({
      vehicle: { ...vehicle, packageType: nextPkg },
      moduleSelection: defaults,
      testReports: report.testReports
        ? { ...report.testReports, enabled: defaults.testRaporlari }
        : undefined,
      serviceScan: report.serviceScan
        ? { ...report.serviceScan, enabled: defaults.servisScan }
        : undefined,
      queryDocuments: report.queryDocuments
        ? { ...report.queryDocuments, enabled: defaults.sorguBelgeleri }
        : undefined,
    });
  };

  const handleToggleModule = (key: ReportModuleKey) => {
    const nextVal = !modules[key];
    const nextSelection = { ...modules, [key]: nextVal };
    const patch: Partial<ExpertiseReport> = {
      moduleSelection: nextSelection,
    };
    if (key === 'testRaporlari') {
      patch.testReports = { ...(report.testReports ?? {}), enabled: nextVal };
    } else if (key === 'servisScan') {
      patch.serviceScan = {
        ...(report.serviceScan ?? { systems: [] }),
        enabled: nextVal,
      };
    } else if (key === 'sorguBelgeleri') {
      patch.queryDocuments = {
        ...(report.queryDocuments ?? {
          damageQuery: { records: [] },
          kmQueryRecords: [],
        }),
        enabled: nextVal,
      };
    }
    onUpdateReport(patch);
  };

  // Dynamic Dyno Power & Torque curve points (1000..6000 RPM)
  const maxHp = Math.max(vehicle.dynoMeasuredHp || 120, 100);
  const maxNm = Math.max(vehicle.dynoTorqueNm || 200, 120);
  const hpScaleMax = Math.ceil(maxHp / 50) * 50 + 50;
  const nmScaleMax = Math.ceil(maxNm / 50) * 50 + 50;

  const rpmSteps = [1000, 2000, 3000, 4000, 5000, 6000];
  const torqueFactors = [0.65, 0.92, 1.0, 0.96, 0.86, 0.72];
  const powerFactors = [0.24, 0.48, 0.72, 0.91, 1.0, 0.92];

  const chartX = (idx: number) => 46 + idx * 54;
  const torqueY = (val: number) => 145 - (val / nmScaleMax) * 120;
  const powerY = (val: number) => 145 - (val / hpScaleMax) * 120;

  const torquePoints = rpmSteps
    .map((_, i) => `${chartX(i)},${torqueY(maxNm * torqueFactors[i]).toFixed(1)}`)
    .join(' ');
  const powerPoints = rpmSteps
    .map((_, i) => `${chartX(i)},${powerY(maxHp * powerFactors[i]).toFixed(1)}`)
    .join(' ');

  const firstCarPhoto =
    report.photos.find(
      (p) => p.category === 'Dış görünüm' || p.category === 'Dış Görünüm'
    ) ?? galleryPhotos[0];

  const leftChassis = chassisItems.slice(0, 9);
  const rightChassis = chassisItems.slice(9, 18);

  // Build ordered A4 pages:
  // 1. Kapak, 2. Kaporta & Boya, 3. Airbag & Güvenlik, 4. Mekanik Kontrol, 5. Test Raporları,
  // 6. Servis Scan, 7. Sorgu Belgeleri, 8. Fotoğraflar, 9. Belge Ekleri
  const a4Pages: A4PageDescriptor[] = [];

  if (modules.kapak) {
    a4Pages.push({
      key: 'kapak',
      title: 'EKSPERTİZ KAPAK RAPORU',
      render: () => (
        <div className="flex flex-1 flex-col justify-between">
          <div className="my-2 grid grid-cols-12 gap-5">
            <div className="col-span-5 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-center">
              <img
                src={companyProfile.logoDataUrl || './poseidon-seal.png'}
                alt={companyProfile.companyName}
                className="h-24 w-24 object-contain"
              />
              <div className="mt-2 text-xs font-black tracking-tight text-slate-900">
                {companyProfile.companyName}
              </div>
              <div className="text-[10px] font-semibold text-slate-500">
                {companyProfile.slogan}
              </div>
              <div className="mt-2 border-2 border-sky-700 px-3 py-0.5 text-center text-xs font-black tracking-wider text-sky-800">
                {companyProfile.tseLabel}
              </div>
              <div className="mt-3 flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold text-white">
                <Award className="h-3.5 w-3.5 text-sky-400" />
                Puan: {score}/100 • {report.recommendation}
              </div>
            </div>

            <div className="col-span-7 space-y-3">
              <div>
                <div className="mb-1.5 inline-block bg-sky-100 px-2 py-0.5 text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  ARAÇ BİLGİLERİ
                </div>
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ['ŞASE NO', vehicle.vin || '—'],
                      ['PLAKA', vehicle.plate || '—'],
                      ['YIL', String(vehicle.year)],
                      ['MARKA / MODEL', `${vehicle.brand} ${vehicle.model}`.trim() || '—'],
                      ['RENK', vehicle.color || '—'],
                      ['ARAÇ KM', `${vehicle.km.toLocaleString('tr-TR')} km`],
                      [
                        'GÜÇ',
                        `${vehicle.dynoMeasuredHp} HP (Fabrika: ${vehicle.enginePowerHp} HP)`,
                      ],
                      ['TARİH', formattedDate],
                    ].map(([k, v]) => (
                      <tr key={k}>
                        <td className="w-32 py-1 font-bold text-slate-700">{k}</td>
                        <td className="w-3 py-1 font-bold text-slate-500">:</td>
                        <td className="py-1 font-semibold text-slate-900">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <div className="mb-1 inline-block bg-red-100 px-2 py-0.5 text-xs font-extrabold uppercase tracking-wider text-red-900">
                  EKSPERTİZ TALEP EDEN
                </div>
                <div className="space-y-0.5 text-xs">
                  <div>
                    <span className="font-bold text-red-800">İSİM SOYİSİM: </span>
                    <span className="font-bold text-slate-900">
                      {vehicle.buyerName || vehicle.customerName || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-red-800">TELEFON: </span>
                    <span className="font-bold text-slate-900">
                      {vehicle.customerPhone || '—'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-lg border-2 border-amber-400 bg-amber-100 px-3 py-1.5">
                  <span className="text-xs font-extrabold text-slate-900">
                    ARACIN ANLIK MOTOR YÜZDESİ:
                  </span>
                  <span className="text-lg font-black text-slate-900">%{dynoRatio}</span>
                </div>
                {kmWarning.flagged && (
                  <div className="rounded-lg border-2 border-red-600 bg-red-50 px-3 py-1.5 text-[10.5px] font-extrabold text-red-900">
                    EK-5 KM UYARI SİSTEMİ: Kilometre sayacı uyarısı (
                    {kmWarning.matchedItems.map((m) => m.code).join(', ')})
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Important Explanations */}
          <div className="my-2">
            <div className="mb-1 text-xs font-extrabold uppercase tracking-wide text-slate-900">
              RAPORA İLİŞKİN ÖNEMLİ AÇIKLAMALAR
            </div>
            <div className="space-y-1 border border-slate-700 p-2.5 text-[10px] leading-relaxed text-slate-800">
              <p>
                1. Değerli müşterimiz bu rapor yukarıda adı geçen kişiye ait olup 3. kişiler
                tarafından kullanılamaz. Yasal hak sadece adı geçen kişiye ait olup 24 saat
                garantilidir. Bu rapor alındıktan 24 saat içinde devri alınmayan araçlar ve 3.
                kişilere devir yapılan araçlar garanti kapsamına dahil değildir.
              </p>
              <p>
                2. Tarafınıza verilen raporlar aracın test merkezimize girmiş olduğu tarihe ilişkin
                mevcut durumu özetlemektedir. Daha sonra kişisel hatalardan dolayı araçta
                oluşabilecek hasar ve sorunlardan firmamız sorumlu tutulamaz.
              </p>
            </div>
          </div>

          {/* Stamp */}
          <div className="mt-2 flex items-end justify-between">
            <div className="space-y-1 text-[11px] font-bold text-sky-800">
              <div>{companyProfile.address}</div>
              <div className="inline-block bg-slate-900 px-2 py-0.5 text-[10px] font-extrabold text-sky-300">
                {companyProfile.noBranchNote} • SHA-256: {verificationCode}
              </div>
            </div>
            <div className="flex h-20 w-44 flex-col items-center justify-center rounded-[50%] border-2 border-sky-700 text-center text-sky-900">
              <span className="text-xs font-black tracking-widest">ONAYLANDI</span>
              <span className="text-[9px] font-bold text-slate-500">
                {companyProfile.shortName}
              </span>
            </div>
          </div>
        </div>
      ),
    });
  }

  if (modules.kaportaBoya) {
    a4Pages.push({
      key: 'kaporta',
      title: 'ARAÇ KAPORTA, BOYA VE 18 NOKTA ŞASE RAPORU',
      render: () => (
        <div className="flex flex-1 flex-col justify-between">
          <div className="text-[9.5px] font-semibold text-slate-600">
            {companyProfile.validityNote} • {companyProfile.plasticNote}
          </div>

          <div className="my-1">
            <ThreeViewCarSvg
              bodyParts={report.bodyParts}
              bodyType={vehicle.bodyType}
              readOnly
              compact
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[leftChassis, rightChassis].map((group, gIdx) => (
              <table
                key={gIdx}
                className="w-full border-collapse border border-slate-700 text-[9.5px]"
              >
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-700 px-2 py-0.5 text-left font-bold">
                      ŞASE / DİREK / PODYE BÖLGESİ
                    </th>
                    <th className="w-24 border border-slate-700 px-1 py-0.5 text-center font-bold">
                      DURUMU
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {group.map((item) => {
                    const meta =
                      CHASSIS_STATUS_META[item.status] ?? CHASSIS_STATUS_META.orijinal;
                    return (
                      <tr key={item.id}>
                        <td className="border border-slate-700 px-2 py-0.5 font-bold">
                          {item.label}
                        </td>
                        <td
                          style={{
                            color: item.status === 'orijinal' ? '#047857' : meta.color,
                          }}
                          className="border border-slate-700 px-1.5 py-0.5 text-center font-black"
                        >
                          {meta.label.toUpperCase()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ))}
          </div>
        </div>
      ),
    });
  }

  if (modules.airbagGuvenlik) {
    const airbagPhotos = airbagItems.filter((a) => Boolean(a.photoDataUrl));
    a4Pages.push({
      key: 'airbag',
      title: 'AİRBAG (SRS) & GÜVENLİK SİSTEMLERİ RAPORU',
      render: () => (
        <div className="flex flex-1 flex-col justify-between gap-2">
          <div className="grid grid-cols-12 gap-3 items-start">
            <div className="col-span-5 rounded-lg border border-slate-300 bg-slate-50/70 p-2">
              <AirbagCabinSvg items={airbagItems} readOnly />
            </div>
            <div className="col-span-7">
              <table className="w-full border-collapse border border-slate-700 text-[10px]">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="border border-slate-700 px-2 py-1 text-left font-bold">
                      GÜVENLİK / SRS NOKTASI (12 NOKTA)
                    </th>
                    <th className="w-32 border border-slate-700 px-2 py-1 text-center font-bold">
                      KONTROL DURUMU
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {airbagItems.map((ab) => {
                    const meta = AIRBAG_STATUS_META[ab.status] ?? AIRBAG_STATUS_META.orijinal;
                    return (
                      <tr key={ab.id}>
                        <td className="border border-slate-300 px-2 py-1 font-bold text-slate-800">
                          {ab.label}
                          {ab.note ? (
                            <span className="block text-[8.5px] font-normal text-slate-500">
                              {ab.note}
                            </span>
                          ) : null}
                        </td>
                        <td
                          style={{
                            color: ab.status === 'orijinal' ? '#047857' : meta.color,
                          }}
                          className="border border-slate-300 px-2 py-1 text-center font-black"
                        >
                          {meta.label.toUpperCase()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {airbagPhotos.length > 0 && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              {airbagPhotos.slice(0, 3).map((ab) => (
                <div
                  key={ab.id}
                  className="overflow-hidden rounded border border-slate-300 bg-slate-50 p-1"
                >
                  <img
                    src={ab.photoDataUrl}
                    alt={ab.label}
                    className="h-24 w-full object-cover rounded"
                  />
                  <div className="mt-1 truncate text-center text-[9px] font-bold text-slate-700">
                    {ab.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="rounded border border-slate-300 bg-slate-50 p-2 text-[9.5px] text-slate-700">
            <strong>SRS Değerlendirme:</strong>{' '}
            {airbagItems.every((a) => a.status === 'orijinal' || a.status === 'yok')
              ? 'Aracın tüm aktif hava yastıkları (SRS), torpido/göğüs, emniyet kemeri fişekleri ve kontrol beyni orijinaldir.'
              : 'Yukarıdaki tabloda işaretlenen güvenlik noktalarında işlem/uyarı kaydı bulunmaktadır.'}
          </div>
        </div>
      ),
    });
  }

  if (modules.mekanikKontrol) {
    a4Pages.push({
      key: 'mekanik',
      title: 'MEKANİK KONTROL & MOTOR PERFORMANSI',
      render: () => (
        <div className="flex flex-1 flex-col justify-between">
          {/* Vehicle Info + Photo */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-7 overflow-hidden rounded-lg border border-slate-300">
              <div className="bg-slate-800 px-3 py-1 text-[11px] font-extrabold tracking-wider text-white">
                TEKNİK ÖZELLİKLER
              </div>
              <table className="w-full text-[10.5px]">
                <tbody className="divide-y divide-slate-200">
                  {[
                    ['Marka / Model', `${vehicle.brand} ${vehicle.model}`.trim() || '—'],
                    ['Yakıt / Vites', `${vehicle.fuel} • ${vehicle.transmission}`],
                    ['Motor Hacmi', vehicle.engineDisplacement || '—'],
                    ['Kilometre', `${vehicle.km.toLocaleString('tr-TR')} km`],
                    ['Şasi No', vehicle.vin || '—'],
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <td className="w-28 bg-slate-50 px-2.5 py-1 font-semibold text-slate-600">
                        {k}
                      </td>
                      <td className="px-2.5 py-1 font-bold text-slate-900">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="col-span-5 flex items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-slate-100">
              {firstCarPhoto ? (
                <img
                  src={resolveReportPhotoUrl(firstCarPhoto)}
                  alt={firstCarPhoto.title}
                  className="h-full max-h-36 w-full object-cover"
                />
              ) : (
                <div className="p-4 text-center text-xs font-semibold text-slate-400">
                  Araç Fotoğrafı Eklenmedi
                </div>
              )}
            </div>
          </div>

          {/* Motor Performance Banner */}
          <div className="my-2 flex items-center justify-between rounded bg-slate-800 px-4 py-1.5 text-white border-r-8 border-orange-500">
            <span className="text-xs font-black tracking-wider">MOTOR PERFORMANSI</span>
            <span className="text-[11px] font-bold text-amber-300">
              Ölçülen: {vehicle.dynoMeasuredHp} HP / {vehicle.dynoTorqueNm} Nm (%{dynoRatio})
            </span>
          </div>

          {/* Dyno Chart + Rating */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-7 rounded-lg border border-slate-200 bg-white p-2.5">
              <div className="mb-1 text-[11px] font-extrabold text-slate-800">
                GÜÇ / TORK GRAFİĞİ
              </div>
              <svg viewBox="0 0 360 175" className="w-full h-auto max-h-40">
                {[25, 55, 85, 115, 145].map((y) => (
                  <line key={y} x1="42" y1={y} x2="325" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                ))}
                <line x1="42" y1="20" x2="42" y2="145" stroke="#64748b" strokeWidth="1.2" />
                <line x1="42" y1="145" x2="325" y2="145" stroke="#64748b" strokeWidth="1.2" />
                <line x1="325" y1="20" x2="325" y2="145" stroke="#64748b" strokeWidth="1.2" />
                <text x="38" y="28" textAnchor="end" fontSize="7.5" fill="#475569">
                  {nmScaleMax}
                </text>
                <text x="38" y="146" textAnchor="end" fontSize="7.5" fill="#475569">
                  0
                </text>
                <text x="329" y="28" fontSize="7.5" fill="#475569">
                  {hpScaleMax}
                </text>
                <text x="329" y="146" fontSize="7.5" fill="#475569">
                  0
                </text>
                {rpmSteps.map((rpm, idx) => (
                  <text
                    key={rpm}
                    x={chartX(idx)}
                    y="157"
                    textAnchor="middle"
                    fontSize="7.5"
                    fill="#475569"
                  >
                    {rpm}
                  </text>
                ))}
                <polyline
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={torquePoints}
                />
                <polyline
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={powerPoints}
                />
              </svg>
            </div>

            <div className="col-span-5 flex flex-col justify-between gap-2">
              <div className="rounded-lg border border-amber-300 bg-amber-50/60 p-2.5">
                <div className="text-[11px] font-black text-slate-900">MOTOR SAĞLIĞI</div>
                <div className="mt-1 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => onUpdateReport({ motorRating: star })}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          star <= motorRating
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-1 text-xs font-extrabold text-slate-700">
                    ({motorRating}/5)
                  </span>
                </div>
                <p className="mt-1.5 text-[10px] leading-snug text-slate-700">
                  {report.motorNotes ||
                    report.overallSummary ||
                    'Motor performans notu girilmedi.'}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[10px]">
                <div className="mb-1 font-extrabold text-slate-900">KONTROL ÖZETİ</div>
                {CATEGORIES.map((cat) => {
                  const items = report.checklist.filter((i) => i.category === cat);
                  const okCount = items.filter((i) => i.status === 'ok').length;
                  const warnCount = items.filter((i) => i.status === 'warning').length;
                  const faultCount = items.filter((i) => i.status === 'fault').length;
                  return (
                    <div key={cat} className="flex items-center justify-between py-0.5">
                      <span className="truncate font-semibold text-slate-700">{cat}</span>
                      <span className="shrink-0 font-bold text-slate-900">
                        {okCount}✓ {warnCount > 0 ? `${warnCount}! ` : ''}
                        {faultCount > 0 ? `${faultCount}✗` : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {flaggedItems.length > 0 && (
            <div className="mt-2 rounded-lg border border-amber-300 bg-amber-50/70 p-2 text-[10px]">
              <div className="font-extrabold text-amber-900">
                Tespit Edilen Uyarı &amp; Arıza Kalemleri:
              </div>
              <ul className="mt-0.5 space-y-0.5 text-amber-950">
                {flaggedItems.slice(0, 4).map((item) => (
                  <li key={item.id}>
                    <strong>[{item.status === 'fault' ? 'ARIZA' : 'DİKKAT'}]</strong>{' '}
                    {item.label}: {item.note || 'Detay notu girilmedi.'}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ),
    });
  }

  if (showTestReports) {
    a4Pages.push({
      key: 'test-raporlari',
      title: 'TEST RAPORLARI (DİNGİL • FREN • SÜSPANSİYON)',
      render: () => (
        <TestReportsReportSection report={report} settings={testSettings} compact />
      ),
    });
  }

  if (showServiceScan) {
    a4Pages.push({
      key: 'servis-scan',
      title: 'SERVİS SCAN (ELEKTRONİK SİSTEM TARAMA)',
      render: () => <ServiceScanReportSection report={report} compact />,
    });
  }

  if (showQueryDocs) {
    a4Pages.push({
      key: 'sorgu-belgeleri',
      title: 'SORGU BELGELERİ (HASAR & KM SORGUSU)',
      render: () => (
        <QueryDocumentsReportSection report={report} settings={testSettings} compact />
      ),
    });
  }

  photoPages.forEach((pagePhotos, pageIdx) => {
    const layout = getPhotoGridLayout(pagePhotos.length);
    a4Pages.push({
      key: `photo-page-${pageIdx}`,
      title: 'ARAÇ FOTOĞRAFLARI',
      subtitle: layout.modeLabel,
      render: () => (
        <div className={`grid gap-3 ${layout.gridClass}`}>
          {pagePhotos.map((photo) => (
            <div
              key={photo.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-300 bg-slate-50"
            >
              <div
                className={`flex ${layout.imageHeightClass} w-full items-center justify-center overflow-hidden bg-slate-900 p-1`}
              >
                <img
                  src={resolveReportPhotoUrl(photo)}
                  alt={photo.title}
                  style={{ transform: `rotate(${photo.rotation ?? 0}deg)` }}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="border-t border-slate-200 bg-white px-2.5 py-1.5">
                <div className="truncate text-[10.5px] font-extrabold text-slate-900">
                  {photo.title || 'Fotoğraf'}
                </div>
                <div className="truncate text-[9.5px] text-slate-500">
                  {photo.category}
                  {photo.description ? ` • ${photo.description}` : ''}
                </div>
              </div>
            </div>
          ))}
        </div>
      ),
    });
  });

  docPages.forEach((docPhoto, docIdx) => {
    a4Pages.push({
      key: `doc-page-${docPhoto.id}`,
      title: `BELGE EKİ: ${docPhoto.title || `BELGE #${docIdx + 1}`}`,
      subtitle: docPhoto.description || undefined,
      render: () => (
        <div className="flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-slate-300 bg-slate-50 p-2">
          <img
            src={resolveReportPhotoUrl(docPhoto)}
            alt={docPhoto.title}
            style={{ transform: `rotate(${docPhoto.rotation ?? 0}deg)` }}
            className="max-h-[215mm] max-w-full object-contain"
          />
        </div>
      ),
    });
  });

  const digitalSectionsCount =
    (modules.kaportaBoya ? 1 : 0) +
    (modules.mekanikKontrol ? 1 : 0) +
    (showTestReports ? 1 : 0) +
    (showServiceScan ? 1 : 0) +
    (showQueryDocs ? 1 : 0);

  return (
    <div className="space-y-5">
      {/* Top Action Bar (Hidden in Print) */}
      <div className="no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Şablon Görünümü
              </label>
              <div className="mt-0.5 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setTemplateMode('poseidon_a4')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    templateMode === 'poseidon_a4'
                      ? 'bg-sky-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Antetli A4 ({a4Pages.length} Sayfa)
                </button>
                <button
                  type="button"
                  onClick={() => setTemplateMode('digital_summary')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    templateMode === 'digital_summary'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Dijital Özet
                </button>
              </div>
            </div>

            {onOpenCompanySettings && (
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  White-Label
                </label>
                <button
                  type="button"
                  onClick={onOpenCompanySettings}
                  className="mt-0.5 inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 transition hover:bg-sky-100"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Firma / Logo Özelleştir
                </button>
              </div>
            )}

            {/* Paket Seçici */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Ekspertiz Paketi
              </label>
              <select
                value={vehicle.packageType}
                onChange={(e) => handlePackageChange(e.target.value as PackageType)}
                className="mt-0.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 focus:border-sky-500 focus:outline-none"
              >
                {PACKAGE_TYPES.map((pkg) => (
                  <option key={pkg} value={pkg}>
                    {pkg}
                  </option>
                ))}
              </select>
            </div>

            {templateMode === 'poseidon_a4' && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Kenar Tasarımı
                  </label>
                  <button
                    type="button"
                    onClick={() => setUseLeftEdgeStrip((v) => !v)}
                    className={`mt-0.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      useLeftEdgeStrip
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {useLeftEdgeStrip ? 'Sol Kenar Şeridi (Açık)' : '4 Kenar Çerçeve'}
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Çerçeve Payı ({orangeBorderMm} mm)
                  </label>
                  <div className="mt-0.5 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                    <input
                      type="range"
                      min={0}
                      max={14}
                      step={1}
                      value={orangeBorderMm}
                      onChange={(e) => setOrangeBorderMm(Number(e.target.value))}
                      className="w-24 accent-sky-600"
                    />
                    <span className="text-[11px] font-bold text-slate-700">
                      {orangeBorderMm} mm
                    </span>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Rapor Durumu
              </label>
              <select
                value={report.status}
                onChange={(e) =>
                  onUpdateReport({ status: e.target.value as ExpertiseReport['status'] })
                }
                className="mt-0.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 focus:border-orange-500 focus:outline-none"
              >
                <option value="Taslak">Taslak (Devam Ediyor)</option>
                <option value="Tamamlandı">Tamamlandı (Onaylı)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Alım Tavsiyesi
              </label>
              <select
                value={report.recommendation}
                onChange={(e) =>
                  onUpdateReport({
                    recommendation: e.target.value as ExpertiseReport['recommendation'],
                  })
                }
                className="mt-0.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 focus:border-orange-500 focus:outline-none"
              >
                <option value="Alınabilir">Alınabilir</option>
                <option value="Pazarlık / Bakım Şartlı">Pazarlık / Bakım Şartlı</option>
                <option value="Riskli / Tavsiye Edilmez">Riskli / Tavsiye Edilmez</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              Yazdır / PDF Al
            </button>
            {templateMode === 'poseidon_a4' && (
              <span className="text-[10px] text-slate-400">
                Önizleme ve PDF birebir aynıdır • Güvenli alan: {210 - totalPaddingMm * 2}×
                {297 - totalPaddingMm * 2} mm
              </span>
            )}
          </div>
        </div>

        {/* Modül Açma / Kapama Anahtarları */}
        <div className="border-t border-slate-100 pt-3">
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Rapora Dahil Edilecek Modüller (Kapak → Kaporta → Airbag → Mekanik → Test → Scan → Sorgu → Fotoğraflar → Belge Ekleri)
          </div>
          <div className="flex flex-wrap gap-2">
            {REPORT_MODULE_META.map((m) => {
              const active = modules[m.key];
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => handleToggleModule(m.key)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-sky-600 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      active ? 'bg-sky-600' : 'bg-slate-300'
                    }`}
                  />
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {templateMode === 'poseidon_a4' ? (
        <div className="print-container flex flex-col items-center gap-8 pb-8">
          {a4Pages.map((page, idx) => (
            <A4ReportSheet
              key={page.key}
              pageTitle={page.title}
              pageSubtitle={page.subtitle}
              pageNumber={idx + 1}
              totalPages={a4Pages.length}
              vehicle={vehicle}
              formattedDate={formattedDate}
              orangeBorderMm={orangeBorderMm}
              safeMarginMm={safeMarginMm}
              useLeftEdgeStrip={useLeftEdgeStrip}
              hideFooter={page.hideFooter}
              companyProfile={companyProfile}
              verificationCode={verificationCode}
            >
              {page.render()}
            </A4ReportSheet>
          ))}
        </div>
      ) : (
        /* =========================================================
           DİJİTAL ÖZET RAPOR
           ========================================================= */
        <div className="print-container mx-auto max-w-5xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b-2 border-slate-900 pb-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <img
                src={companyProfile.logoDataUrl || './poseidon-seal.png'}
                alt={companyProfile.companyName}
                className="h-12 w-12 rounded-xl border border-slate-200 bg-white object-contain p-1"
              />
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                  {companyProfile.companyName}
                </h1>
                <p className="text-xs font-medium text-slate-500">
                  {companyProfile.tseFooter} • {companyProfile.branchLocation}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-left sm:text-right">
                <div className="text-xs font-semibold text-slate-400">
                  SIRA NO #{vehicle.serialNo ?? 6869} • {vehicle.reportNo}
                </div>
                <div className="text-xs text-slate-500">
                  {formattedDate} • {vehicle.packageType}
                </div>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
                <QrCode className="h-9 w-9" />
              </div>
            </div>
          </div>

          {modules.kapak && (
            <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-12">
              <div className="flex flex-col items-center justify-center rounded-xl bg-white p-4 text-center shadow-xs sm:col-span-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Ekspertiz Puanı
                </span>
                <div
                  className={`mt-1 text-4xl font-black ${
                    score >= 85
                      ? 'text-emerald-600'
                      : score >= 65
                        ? 'text-amber-600'
                        : 'text-red-600'
                  }`}
                >
                  {score}
                  <span className="text-base font-semibold text-slate-400">/100</span>
                </div>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
                  <Award className="h-3 w-3" />
                  {report.recommendation}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:col-span-9 sm:grid-cols-4">
                <div>
                  <span className="text-slate-400">Plaka</span>
                  <div className="font-bold text-slate-900">{vehicle.plate}</div>
                </div>
                <div>
                  <span className="text-slate-400">Marka / Model</span>
                  <div className="font-bold text-slate-900">
                    {vehicle.brand} {vehicle.model}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Model Yılı / Renk</span>
                  <div className="font-bold text-slate-900">
                    {vehicle.year} • {vehicle.color}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Kilometre</span>
                  <div className="font-bold text-slate-900">
                    {vehicle.km.toLocaleString('tr-TR')} km
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Şasi No (VIN)</span>
                  <div className="font-mono font-semibold text-slate-800">{vehicle.vin}</div>
                </div>
                <div>
                  <span className="text-slate-400">Yakıt / Vites</span>
                  <div className="font-bold text-slate-900">
                    {vehicle.fuel} • {vehicle.transmission}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Dyno Motor Gücü</span>
                  <div className="font-bold text-slate-900">
                    {vehicle.dynoMeasuredHp} / {vehicle.enginePowerHp} HP (%{dynoRatio})
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Talep Eden</span>
                  <div className="font-bold text-slate-900">
                    {vehicle.buyerName || vehicle.customerName}
                  </div>
                </div>
              </div>
            </div>
          )}

          {modules.kaportaBoya && (
            <div className="print-break-inside-avoid">
              <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-900">
                Kaporta &amp; Boya Ekspertiz Şeması ({vehicle.bodyType || 'Sedan Otomobil'})
              </h2>
              <div className="rounded-xl border border-slate-200 p-4">
                <ThreeViewCarSvg
                  bodyParts={report.bodyParts}
                  bodyType={vehicle.bodyType}
                  readOnly
                  compact
                />
              </div>
            </div>
          )}

          {modules.airbagGuvenlik && (
            <div className="print-break-inside-avoid">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-slate-900">
                <ShieldCheck className="h-4 w-4 text-sky-600" />
                Airbag (SRS) &amp; Güvenlik Kontrolleri (12 Nokta)
              </h2>
              <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {airbagItems.map((ab) => {
                  const meta = AIRBAG_STATUS_META[ab.status] ?? AIRBAG_STATUS_META.orijinal;
                  return (
                    <div
                      key={ab.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
                    >
                      <span className="truncate font-semibold text-slate-800">{ab.label}</span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${meta.bgClass} ${meta.textClass}`}
                      >
                        {meta.short}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {modules.mekanikKontrol && (
            <div className="print-break-inside-avoid">
              <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-900">
                Mekanik, Alt Takım &amp; OBD-II Kontrol Özeti
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {CATEGORIES.map((category) => {
                  const items = report.checklist.filter((i) => i.category === category);
                  const okCount = items.filter((i) => i.status === 'ok').length;
                  const warnCount = items.filter((i) => i.status === 'warning').length;
                  const faultCount = items.filter((i) => i.status === 'fault').length;
                  return (
                    <div
                      key={category}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                    >
                      <div className="text-xs font-bold text-slate-900">{category}</div>
                      <div className="mt-2 flex items-center gap-3 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> {okCount} İyi
                        </span>
                        <span className="inline-flex items-center gap-1 text-amber-700">
                          <AlertTriangle className="h-3.5 w-3.5" /> {warnCount} Dikkat
                        </span>
                        <span className="inline-flex items-center gap-1 text-red-700">
                          <XCircle className="h-3.5 w-3.5" /> {faultCount} Arıza
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {showTestReports && (
            <div className="print-break-inside-avoid">
              <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-900">
                Test Raporları (Dingil, Fren &amp; Süspansiyon)
              </h2>
              <TestReportsReportSection report={report} settings={testSettings} />
            </div>
          )}

          {showServiceScan && (
            <div className="print-break-inside-avoid">
              <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-900">
                Servis Scan (Elektronik Sistem Tarama)
              </h2>
              <ServiceScanReportSection report={report} />
            </div>
          )}

          {showQueryDocs && (
            <div className="print-break-inside-avoid">
              <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-900">
                Sorgu Belgeleri (Hasar &amp; KM Sorgusu)
              </h2>
              <QueryDocumentsReportSection report={report} settings={testSettings} />
            </div>
          )}

          {modules.fotograflar && galleryPhotos.length > 0 && (
            <div className="print-break-inside-avoid">
              <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-900">
                Araç &amp; Hasar Fotoğrafları (
                {getPhotoGridLayout(Math.min(6, galleryPhotos.length)).modeLabel})
              </h2>
              <div
                className={`grid gap-3 ${
                  getPhotoGridLayout(Math.min(6, galleryPhotos.length)).gridClass
                }`}
              >
                {galleryPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                  >
                    <div className="flex h-48 w-full items-center justify-center overflow-hidden bg-slate-900 p-1">
                      <img
                        src={resolveReportPhotoUrl(photo)}
                        alt={photo.title}
                        style={{ transform: `rotate(${photo.rotation ?? 0}deg)` }}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="bg-white px-3 py-2">
                      <div className="text-xs font-bold text-slate-900">{photo.title}</div>
                      <div className="text-[11px] text-slate-500">
                        {photo.category}
                        {photo.description ? ` • ${photo.description}` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {modules.belgeEkleri && documentPhotos.length > 0 && (
            <div className="print-break-inside-avoid">
              <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-900">
                Ek Belge Fotoğrafları ({documentPhotos.length})
              </h2>
              <div className="space-y-3">
                {documentPhotos.map((docPhoto) => (
                  <div
                    key={docPhoto.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="mb-2 text-xs font-extrabold text-slate-900">
                      {docPhoto.title}
                      {docPhoto.description ? ` — ${docPhoto.description}` : ''}
                    </div>
                    <div className="flex max-h-[520px] items-center justify-center overflow-hidden rounded-lg bg-white p-2">
                      <img
                        src={resolveReportPhotoUrl(docPhoto)}
                        alt={docPhoto.title}
                        style={{ transform: `rotate(${docPhoto.rotation ?? 0}deg)` }}
                        className="max-h-[500px] max-w-full object-contain"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="print-break-inside-avoid">
            <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wider text-slate-900">
              {digitalSectionsCount + 1}. Eksper Genel Değerlendirme &amp; Sonuç
            </h2>
            <textarea
              rows={3}
              value={report.overallSummary}
              onChange={(e) => onUpdateReport({ overallSummary: e.target.value })}
              placeholder="Araç hakkında genel kanaat ve müşteri tavsiyelerini yazın..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs leading-relaxed text-slate-800 focus:border-orange-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};
