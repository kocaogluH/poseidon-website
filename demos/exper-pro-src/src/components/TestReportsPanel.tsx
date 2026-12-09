import React from 'react';
import type {
  BrakeMetricStatus,
  ExpertiseReport,
  SuspensionStatus,
  TestChartsData,
  TestReportSettings,
  TestReportsData,
  WheelValues,
} from '../types/ekspertiz';
import {
  calculateBrakeDiffPercent,
  calculateSuspensionDiff,
  createEmptyTestReports,
  evaluateBrakeDiffStatus,
  evaluateSuspensionStatus,
  formatTrCompact,
  formatTrDecimal,
  isTestReportsEnabledForReport,
  isValidNumber,
  resolveBrakeMetricStatus,
} from '../utils/testReportsEngine';
import { AxleScaleBar } from './AxleScaleBar';
import { BrakeSchematicSvg } from './BrakeSchematicSvg';
import {
  Activity,
  Gauge,
  ImagePlus,
  Info,
  Settings2,
  Sliders,
  Trash2,
} from 'lucide-react';

interface TestReportsPanelProps {
  report: ExpertiseReport;
  settings: TestReportSettings;
  onUpdateTestReports: (next: TestReportsData) => void;
  onOpenSettings: () => void;
}

const WHEEL_LABELS: { key: keyof WheelValues; label: string }[] = [
  { key: 'fl', label: 'Ön Sol' },
  { key: 'fr', label: 'Ön Sağ' },
  { key: 'rl', label: 'Arka Sol' },
  { key: 'rr', label: 'Arka Sağ' },
];

const CHART_FIELDS: { key: keyof TestChartsData; label: string }[] = [
  { key: 'frontBrakeChart', label: 'Ön Fren Grafiği' },
  { key: 'rearBrakeChart', label: 'Arka Fren Grafiği' },
  { key: 'suspensionFrontLeftChart', label: 'Süspansiyon Ön Sol Grafiği' },
  { key: 'suspensionFrontRightChart', label: 'Süspansiyon Ön Sağ Grafiği' },
  { key: 'suspensionRearLeftChart', label: 'Süspansiyon Arka Sol Grafiği' },
  { key: 'suspensionRearRightChart', label: 'Süspansiyon Arka Sağ Grafiği' },
];

function parseNumInput(raw: string): number | null {
  if (raw.trim() === '') return null;
  const num = Number(raw.replace(',', '.'));
  return Number.isFinite(num) ? num : null;
}

function suspensionBadgeClass(status: SuspensionStatus | null): string {
  if (status === 'İyi') return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  if (status === 'Orta') return 'bg-amber-100 text-amber-800 border-amber-300';
  if (status === 'Zayıf') return 'bg-red-100 text-red-800 border-red-300';
  return 'bg-slate-100 text-slate-500 border-slate-200';
}

export const TestReportsPanel: React.FC<TestReportsPanelProps> = ({
  report,
  settings,
  onUpdateTestReports,
  onOpenSettings,
}) => {
  const data = report.testReports ?? createEmptyTestReports();
  const isEnabled = isTestReportsEnabledForReport(report, settings);
  const packageDefault = settings.packageDefaults[report.vehicle.packageType] ?? true;

  const updateAxle = (patch: Partial<NonNullable<TestReportsData['axle']>>) => {
    onUpdateTestReports({
      ...data,
      axle: { ...data.axle, ...patch },
    });
  };

  const updateBrake = (patch: Partial<NonNullable<TestReportsData['brake']>>) => {
    onUpdateTestReports({
      ...data,
      brake: { ...data.brake, ...patch },
    });
  };

  const updateSuspension = (patch: Partial<NonNullable<TestReportsData['suspension']>>) => {
    onUpdateTestReports({
      ...data,
      suspension: { ...data.suspension, ...patch },
    });
  };

  const updateCharts = (patch: Partial<TestChartsData>) => {
    onUpdateTestReports({
      ...data,
      charts: { ...data.charts, ...patch },
    });
  };

  const handleChartUpload = (key: keyof TestChartsData, file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateCharts({ [key]: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  // Live calculations
  const frontBrakeDiff = calculateBrakeDiffPercent(
    data.brake?.frontLeftKn,
    data.brake?.frontRightKn
  );
  const rearBrakeDiff = calculateBrakeDiffPercent(
    data.brake?.rearLeftKn,
    data.brake?.rearRightKn
  );
  const handbrakeDiff = calculateBrakeDiffPercent(
    data.brake?.handbrakeLeftKn,
    data.brake?.handbrakeRightKn
  );
  const handbrakeStatus = evaluateBrakeDiffStatus(handbrakeDiff, settings);

  const frontSuspDiff = calculateSuspensionDiff(
    data.suspension?.frontLeftPct,
    data.suspension?.frontRightPct
  );
  const rearSuspDiff = calculateSuspensionDiff(
    data.suspension?.rearLeftPct,
    data.suspension?.rearRightPct
  );

  return (
    <div className="space-y-5">
      {/* Top Banner: Module Status + Package Connection + Settings */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-orange-500">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                Test Raporları Modülü
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  isEnabled
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {isEnabled ? 'Raporda Açık' : 'Raporda Kapalı'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Paket: <span className="font-semibold text-slate-700">{report.vehicle.packageType}</span>{' '}
              (Varsayılan: {packageDefault ? 'Açık' : 'Kapalı'}). Yalnızca doldurulan testler ve
              yüklenen grafikler rapora yansır.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateTestReports({ ...data, enabled: !isEnabled })}
            className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
              isEnabled
                ? 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'
                : 'border-orange-600 bg-orange-600 text-white hover:bg-orange-700'
            }`}
          >
            {isEnabled ? 'Bu Raporda Kapat' : 'Bu Raporda Aç'}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          >
            <Settings2 className="h-3.5 w-3.5 text-orange-600" />
            Eşik & Birim Ayarları
          </button>
        </div>
      </div>

      {!isEnabled && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
          <Info className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>{report.vehicle.packageType}</strong> paketi için Test Raporları modülü
            varsayılan olarak kapalıdır. İsterseniz yukarıdaki &ldquo;Bu Raporda Aç&rdquo; butonu ile
            etkinleştirebilirsiniz.
          </span>
        </div>
      )}

      {/* A) DİNGİL DEĞERİ */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-600 text-xs font-black text-white">
              A
            </span>
            <h3 className="text-sm font-extrabold text-slate-900">
              Dingil Değeri (Yanal Kayma)
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Birim: <strong className="text-slate-800">{settings.axleUnit}</strong> • 0–
            {settings.axleThresholds.okMax} Uygun, {settings.axleThresholds.okMax}–
            {settings.axleThresholds.normalMax} Normal, {settings.axleThresholds.normalMax}–100
            Kontrol
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Ön Dingil Değeri ({settings.axleUnit})
              </label>
              <input
                type="number"
                step="any"
                value={data.axle?.front ?? ''}
                onChange={(e) => updateAxle({ front: parseNumInput(e.target.value) })}
                placeholder={`Örn: 4 (${settings.axleUnit})`}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
            <AxleScaleBar label="Ön Dingil" value={data.axle?.front} settings={settings} />
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Arka Dingil Değeri ({settings.axleUnit})
              </label>
              <input
                type="number"
                step="any"
                value={data.axle?.rear ?? ''}
                onChange={(e) => updateAxle({ rear: parseNumInput(e.target.value) })}
                placeholder={`Örn: 9 (${settings.axleUnit})`}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
            <AxleScaleBar label="Arka Dingil" value={data.axle?.rear} settings={settings} />
          </div>
        </div>
      </div>

      {/* B) FREN TESTİ */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-600 text-xs font-black text-white">
              B
            </span>
            <h3 className="text-sm font-extrabold text-slate-900">
              Fren Testi & El Freni
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Fark % ≤ {settings.brakeDiffMax} Uygun • Üstü Kontrol
          </span>
        </div>

        {/* Fren Kuvvetleri + Üstten Şema */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Ön Sol Kuvvet (kN)
                </label>
                <input
                  type="number"
                  step="any"
                  value={data.brake?.frontLeftKn ?? ''}
                  onChange={(e) => updateBrake({ frontLeftKn: parseNumInput(e.target.value) })}
                  placeholder="Örn: 2.84"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Ön Sağ Kuvvet (kN)
                </label>
                <input
                  type="number"
                  step="any"
                  value={data.brake?.frontRightKn ?? ''}
                  onChange={(e) => updateBrake({ frontRightKn: parseNumInput(e.target.value) })}
                  placeholder="Örn: 2.27"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Arka Sol Kuvvet (kN)
                </label>
                <input
                  type="number"
                  step="any"
                  value={data.brake?.rearLeftKn ?? ''}
                  onChange={(e) => updateBrake({ rearLeftKn: parseNumInput(e.target.value) })}
                  placeholder="Örn: 2.66"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Arka Sağ Kuvvet (kN)
                </label>
                <input
                  type="number"
                  step="any"
                  value={data.brake?.rearRightKn ?? ''}
                  onChange={(e) => updateBrake({ rearRightKn: parseNumInput(e.target.value) })}
                  placeholder="Örn: 2.42"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            {/* El Freni */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900">El Freni (kN)</span>
                {handbrakeDiff !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      handbrakeStatus === 'Uygun'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    Fark: %{formatTrDecimal(handbrakeDiff, 2)} ({handbrakeStatus})
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Sol Kuvvet (kN)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={data.brake?.handbrakeLeftKn ?? ''}
                    onChange={(e) =>
                      updateBrake({ handbrakeLeftKn: parseNumInput(e.target.value) })
                    }
                    placeholder="Örn: 0.26"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                    Sağ Kuvvet (kN)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={data.brake?.handbrakeRightKn ?? ''}
                    onChange={(e) =>
                      updateBrake({ handbrakeRightKn: parseNumInput(e.target.value) })
                    }
                    placeholder="Örn: 0.20"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Araç Üstten Şeması */}
          <div className="lg:col-span-6">
            <div className="mb-1.5 text-xs font-bold text-slate-600">
              Araç Üstten Fren Şeması (Canlı Önizleme)
            </div>
            <BrakeSchematicSvg brake={data.brake} settings={settings} />
            <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-500">
              <span>
                Ön Fark:{' '}
                <strong className="text-slate-800">
                  {frontBrakeDiff !== null ? `%${formatTrDecimal(frontBrakeDiff, 2)}` : '—'}
                </strong>
              </span>
              <span>•</span>
              <span>
                Arka Fark:{' '}
                <strong className="text-slate-800">
                  {rearBrakeDiff !== null ? `%${formatTrDecimal(rearBrakeDiff, 2)}` : '—'}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Verimlilik % & Eğrilik % */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {/* Verimlilik % */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">
                Verimlilik % (Normal / Kontrol)
              </span>
              <span className="text-[10px] font-semibold text-slate-500">
                {isValidNumber(settings.brakeEfficiencyMin)
                  ? `Eşik: ≥ %${settings.brakeEfficiencyMin}`
                  : 'Elle seçim'}
              </span>
            </div>
            <div className="space-y-2">
              {WHEEL_LABELS.map(({ key, label }) => {
                const val = data.brake?.efficiency?.[key] ?? null;
                const manual = data.brake?.efficiencyStatus?.[key];
                const resolved = resolveBrakeMetricStatus(
                  val,
                  settings.brakeEfficiencyMin,
                  manual,
                  'min'
                );
                return (
                  <div key={key} className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-4 text-xs font-semibold text-slate-700">{label}</span>
                    <input
                      type="number"
                      step="any"
                      value={val ?? ''}
                      onChange={(e) =>
                        updateBrake({
                          efficiency: {
                            ...data.brake?.efficiency,
                            [key]: parseNumInput(e.target.value),
                          },
                        })
                      }
                      placeholder="%"
                      className="col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                    />
                    <select
                      value={resolved ?? ''}
                      onChange={(e) =>
                        updateBrake({
                          efficiencyStatus: {
                            ...data.brake?.efficiencyStatus,
                            [key]: (e.target.value || undefined) as BrakeMetricStatus | undefined,
                          },
                        })
                      }
                      className={`col-span-4 rounded-lg border px-2 py-1.5 text-xs font-bold focus:outline-none ${
                        resolved === 'Normal'
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : resolved === 'Kontrol'
                            ? 'border-red-300 bg-red-50 text-red-800'
                            : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <option value="">Seçiniz</option>
                      <option value="Normal">Normal</option>
                      <option value="Kontrol">Kontrol</option>
                    </select>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Eğrilik % */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">
                Eğrilik % (Normal / Kontrol)
              </span>
              <span className="text-[10px] font-semibold text-slate-500">
                {isValidNumber(settings.brakeOvalityMax)
                  ? `Eşik: ≤ %${settings.brakeOvalityMax}`
                  : 'Elle seçim'}
              </span>
            </div>
            <div className="space-y-2">
              {WHEEL_LABELS.map(({ key, label }) => {
                const val = data.brake?.ovality?.[key] ?? null;
                const manual = data.brake?.ovalityStatus?.[key];
                const resolved = resolveBrakeMetricStatus(
                  val,
                  settings.brakeOvalityMax,
                  manual,
                  'max'
                );
                return (
                  <div key={key} className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-4 text-xs font-semibold text-slate-700">{label}</span>
                    <input
                      type="number"
                      step="any"
                      value={val ?? ''}
                      onChange={(e) =>
                        updateBrake({
                          ovality: {
                            ...data.brake?.ovality,
                            [key]: parseNumInput(e.target.value),
                          },
                        })
                      }
                      placeholder="%"
                      className="col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                    />
                    <select
                      value={resolved ?? ''}
                      onChange={(e) =>
                        updateBrake({
                          ovalityStatus: {
                            ...data.brake?.ovalityStatus,
                            [key]: (e.target.value || undefined) as BrakeMetricStatus | undefined,
                          },
                        })
                      }
                      className={`col-span-4 rounded-lg border px-2 py-1.5 text-xs font-bold focus:outline-none ${
                        resolved === 'Normal'
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : resolved === 'Kontrol'
                            ? 'border-red-300 bg-red-50 text-red-800'
                            : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <option value="">Seçiniz</option>
                      <option value="Normal">Normal</option>
                      <option value="Kontrol">Kontrol</option>
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* C) SÜSPANSİYON TESTİ */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-600 text-xs font-black text-white">
              C
            </span>
            <h3 className="text-sm font-extrabold text-slate-900">
              Süspansiyon Testi (Tutunma %)
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            ≥{settings.suspensionThresholds.goodMin} İyi • {settings.suspensionThresholds.fairMin}–
            {settings.suspensionThresholds.goodMin - 1} Orta • &lt;
            {settings.suspensionThresholds.fairMin} Zayıf
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Ön Süspansiyon */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">Ön Süspansiyon</span>
              <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                Ön Fark: {frontSuspDiff !== null ? formatTrCompact(frontSuspDiff) : '—'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: 'Ön Sol (%)',
                  val: data.suspension?.frontLeftPct,
                  onChange: (v: number | null) => updateSuspension({ frontLeftPct: v }),
                },
                {
                  label: 'Ön Sağ (%)',
                  val: data.suspension?.frontRightPct,
                  onChange: (v: number | null) => updateSuspension({ frontRightPct: v }),
                },
              ].map((item) => {
                const st = evaluateSuspensionStatus(item.val, settings);
                return (
                  <div key={item.label}>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-[11px] font-semibold text-slate-600">
                        {item.label}
                      </label>
                      {st && (
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${suspensionBadgeClass(st)}`}
                        >
                          {st}
                        </span>
                      )}
                    </div>
                    <input
                      type="number"
                      step="any"
                      value={item.val ?? ''}
                      onChange={(e) => item.onChange(parseNumInput(e.target.value))}
                      placeholder="Örn: 98"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Arka Süspansiyon */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">Arka Süspansiyon</span>
              <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                Arka Fark: {rearSuspDiff !== null ? formatTrCompact(rearSuspDiff) : '—'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: 'Arka Sol (%)',
                  val: data.suspension?.rearLeftPct,
                  onChange: (v: number | null) => updateSuspension({ rearLeftPct: v }),
                },
                {
                  label: 'Arka Sağ (%)',
                  val: data.suspension?.rearRightPct,
                  onChange: (v: number | null) => updateSuspension({ rearRightPct: v }),
                },
              ].map((item) => {
                const st = evaluateSuspensionStatus(item.val, settings);
                return (
                  <div key={item.label}>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-[11px] font-semibold text-slate-600">
                        {item.label}
                      </label>
                      {st && (
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${suspensionBadgeClass(st)}`}
                        >
                          {st}
                        </span>
                      )}
                    </div>
                    <input
                      type="number"
                      step="any"
                      value={item.val ?? ''}
                      onChange={(e) => item.onChange(parseNumInput(e.target.value))}
                      placeholder="Örn: 97"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* D) GRAFİKLER */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-600 text-xs font-black text-white">
              D
            </span>
            <h3 className="text-sm font-extrabold text-slate-900">
              Test Cihazı Grafikleri
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Boş bırakılan grafik alanları raporda hiç görünmez
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CHART_FIELDS.map(({ key, label }) => {
            const imgUrl = data.charts?.[key];
            return (
              <div
                key={key}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">{label}</span>
                  {imgUrl && (
                    <button
                      type="button"
                      onClick={() => updateCharts({ [key]: undefined })}
                      className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-50"
                      title="Grafiği Kaldır"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Sil
                    </button>
                  )}
                </div>

                {imgUrl ? (
                  <div className="flex h-32 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                    <img
                      src={imgUrl}
                      alt={label}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : (
                  <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-slate-300 bg-white text-slate-500 transition hover:border-orange-500 hover:text-orange-600">
                    <ImagePlus className="h-5 w-5" />
                    <span className="text-[11px] font-semibold">Grafik Yükle</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleChartUpload(key, e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick legend footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-900 px-4 py-2.5 text-[11px] text-slate-300">
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-orange-500" />
          <span>Ek-1 Eşik Motoru aktif — tüm hesaplamalar anlık güncellenir.</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Sliders className="h-3.5 w-3.5 text-orange-400" />
          <span>Eşikler ve dingil birimi ayarlardan özelleştirilebilir.</span>
        </div>
      </div>
    </div>
  );
};
