import React from 'react';
import type {
  ExpertiseReport,
  SuspensionStatus,
  TestChartsData,
  TestReportSettings,
  WheelValues,
} from '../types/ekspertiz';
import {
  calculateBrakeDiffPercent,
  calculateSuspensionDiff,
  DEFAULT_TEST_REPORT_SETTINGS,
  evaluateBrakeDiffStatus,
  evaluateSuspensionStatus,
  formatTrCompact,
  formatTrDecimal,
  hasAnyTestCharts,
  hasAxleData,
  hasBrakeData,
  hasSuspensionData,
  isValidNumber,
  resolveBrakeMetricStatus,
} from '../utils/testReportsEngine';
import { AxleScaleBar } from './AxleScaleBar';
import { BrakeSchematicSvg } from './BrakeSchematicSvg';

interface TestReportsReportSectionProps {
  report: ExpertiseReport;
  settings?: TestReportSettings;
  compact?: boolean;
}

const WHEEL_ITEMS: { key: keyof WheelValues; label: string }[] = [
  { key: 'fl', label: 'Ön Sol' },
  { key: 'fr', label: 'Ön Sağ' },
  { key: 'rl', label: 'Arka Sol' },
  { key: 'rr', label: 'Arka Sağ' },
];

const CHART_ITEMS: { key: keyof TestChartsData; label: string }[] = [
  { key: 'frontBrakeChart', label: 'Ön Fren Grafiği' },
  { key: 'rearBrakeChart', label: 'Arka Fren Grafiği' },
  { key: 'suspensionFrontLeftChart', label: 'Süspansiyon Ön Sol Grafiği' },
  { key: 'suspensionFrontRightChart', label: 'Süspansiyon Ön Sağ Grafiği' },
  { key: 'suspensionRearLeftChart', label: 'Süspansiyon Arka Sol Grafiği' },
  { key: 'suspensionRearRightChart', label: 'Süspansiyon Arka Sağ Grafiği' },
];

function suspBadgeClass(status: SuspensionStatus | null): string {
  if (status === 'İyi') return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  if (status === 'Orta') return 'bg-amber-100 text-amber-800 border-amber-300';
  if (status === 'Zayıf') return 'bg-red-100 text-red-800 border-red-300';
  return 'bg-slate-100 text-slate-500 border-slate-200';
}

export const TestReportsReportSection: React.FC<TestReportsReportSectionProps> = ({
  report,
  settings = DEFAULT_TEST_REPORT_SETTINGS,
  compact = false,
}) => {
  const tr = report.testReports;
  if (!tr) return null;

  const showAxle = hasAxleData(tr);
  const showBrake = hasBrakeData(tr);
  const showSuspension = hasSuspensionData(tr);
  const showCharts = hasAnyTestCharts(tr);

  const brake = tr.brake;
  const hasForceValues =
    isValidNumber(brake?.frontLeftKn) ||
    isValidNumber(brake?.frontRightKn) ||
    isValidNumber(brake?.rearLeftKn) ||
    isValidNumber(brake?.rearRightKn);

  const hasHandbrake =
    isValidNumber(brake?.handbrakeLeftKn) || isValidNumber(brake?.handbrakeRightKn);
  const handbrakeDiff = calculateBrakeDiffPercent(
    brake?.handbrakeLeftKn,
    brake?.handbrakeRightKn
  );
  const handbrakeStatus = evaluateBrakeDiffStatus(handbrakeDiff, settings);

  const hasEfficiencyOrOvality = WHEEL_ITEMS.some(
    ({ key }) =>
      isValidNumber(brake?.efficiency?.[key]) ||
      Boolean(brake?.efficiencyStatus?.[key]) ||
      isValidNumber(brake?.ovality?.[key]) ||
      Boolean(brake?.ovalityStatus?.[key])
  );

  const frontSuspDiff = calculateSuspensionDiff(
    tr.suspension?.frontLeftPct,
    tr.suspension?.frontRightPct
  );
  const rearSuspDiff = calculateSuspensionDiff(
    tr.suspension?.rearLeftPct,
    tr.suspension?.rearRightPct
  );

  const uploadedCharts = CHART_ITEMS.filter(({ key }) => Boolean(tr.charts?.[key]));

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-4'}>
      {/* A) DİNGİL DEĞERİ */}
      {showAxle && (
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
          <div className="flex items-center justify-between bg-slate-900 px-3 py-1.5 text-white">
            <span className="text-[11px] font-black tracking-wider uppercase">
              A) DİNGİL DEĞERİ (YANAL KAYMA)
            </span>
            <span className="rounded bg-orange-600 px-2 py-0.5 text-[9.5px] font-bold">
              Birim: {settings.axleUnit}
            </span>
          </div>
          <div className={`grid gap-2.5 ${compact ? 'p-2.5' : 'p-3.5'} sm:grid-cols-2`}>
            {isValidNumber(tr.axle?.front) && (
              <AxleScaleBar
                label="Ön Dingil"
                value={tr.axle?.front}
                settings={settings}
                compact={compact}
              />
            )}
            {isValidNumber(tr.axle?.rear) && (
              <AxleScaleBar
                label="Arka Dingil"
                value={tr.axle?.rear}
                settings={settings}
                compact={compact}
              />
            )}
          </div>
        </div>
      )}

      {/* B) FREN TESTİ */}
      {showBrake && (
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
          <div className="flex items-center justify-between bg-slate-900 px-3 py-1.5 text-white">
            <span className="text-[11px] font-black tracking-wider uppercase">
              B) FREN TESTİ & EL FRENİ
            </span>
            <span className="rounded bg-orange-600 px-2 py-0.5 text-[9.5px] font-bold">
              Fark Eşiği: ≤ %{settings.brakeDiffMax} Uygun
            </span>
          </div>

          <div className={`space-y-2.5 ${compact ? 'p-2.5' : 'p-3.5'}`}>
            {(hasForceValues || hasHandbrake) && (
              <div className="grid gap-2.5 sm:grid-cols-12">
                {hasForceValues && (
                  <div className={hasHandbrake ? 'sm:col-span-8' : 'sm:col-span-12'}>
                    <BrakeSchematicSvg brake={brake} settings={settings} compact={compact} />
                  </div>
                )}

                {hasHandbrake && (
                  <div
                    className={`${
                      hasForceValues ? 'sm:col-span-4' : 'sm:col-span-12'
                    } flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-2.5`}
                  >
                    <div>
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-900">
                        El Freni Testi
                      </div>
                      <div className="mt-2 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Sol Kuvvet</span>
                          <span className="font-bold text-slate-900">
                            {isValidNumber(brake?.handbrakeLeftKn)
                              ? `${formatTrDecimal(brake?.handbrakeLeftKn, 2)} kN`
                              : '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Sağ Kuvvet</span>
                          <span className="font-bold text-slate-900">
                            {isValidNumber(brake?.handbrakeRightKn)
                              ? `${formatTrDecimal(brake?.handbrakeRightKn, 2)} kN`
                              : '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-200 pt-1.5">
                          <span className="text-slate-500">Fark %</span>
                          <span className="font-black text-slate-900">
                            {handbrakeDiff !== null ? `%${formatTrDecimal(handbrakeDiff, 2)}` : '—'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {handbrakeStatus && (
                      <div
                        className={`mt-2 rounded-lg border px-2 py-1 text-center text-[11px] font-extrabold ${
                          handbrakeStatus === 'Uygun'
                            ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                            : 'border-red-300 bg-red-100 text-red-800'
                        }`}
                      >
                        Durum: {handbrakeStatus}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Verimlilik & Eğrilik Tablosu */}
            {hasEfficiencyOrOvality && (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-[10.5px]">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700">
                      <th className="border-b border-slate-200 px-2.5 py-1 text-left font-extrabold">
                        Tekerlek
                      </th>
                      <th className="border-b border-slate-200 px-2.5 py-1 text-center font-extrabold">
                        Verimlilik %
                      </th>
                      <th className="border-b border-slate-200 px-2.5 py-1 text-center font-extrabold">
                        Durum
                      </th>
                      <th className="border-b border-slate-200 px-2.5 py-1 text-center font-extrabold">
                        Eğrilik %
                      </th>
                      <th className="border-b border-slate-200 px-2.5 py-1 text-center font-extrabold">
                        Durum
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {WHEEL_ITEMS.map(({ key, label }) => {
                      const effVal = brake?.efficiency?.[key];
                      const effStatus = resolveBrakeMetricStatus(
                        effVal,
                        settings.brakeEfficiencyMin,
                        brake?.efficiencyStatus?.[key],
                        'min'
                      );
                      const ovalVal = brake?.ovality?.[key];
                      const ovalStatus = resolveBrakeMetricStatus(
                        ovalVal,
                        settings.brakeOvalityMax,
                        brake?.ovalityStatus?.[key],
                        'max'
                      );

                      if (
                        !isValidNumber(effVal) &&
                        !effStatus &&
                        !isValidNumber(ovalVal) &&
                        !ovalStatus
                      ) {
                        return null;
                      }

                      return (
                        <tr key={key}>
                          <td className="px-2.5 py-1 font-bold text-slate-900">{label}</td>
                          <td className="px-2.5 py-1 text-center font-semibold text-slate-800">
                            {isValidNumber(effVal) ? `%${formatTrCompact(effVal)}` : '—'}
                          </td>
                          <td className="px-2.5 py-1 text-center">
                            {effStatus ? (
                              <span
                                className={`inline-block rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                                  effStatus === 'Normal'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {effStatus}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="px-2.5 py-1 text-center font-semibold text-slate-800">
                            {isValidNumber(ovalVal) ? `%${formatTrCompact(ovalVal)}` : '—'}
                          </td>
                          <td className="px-2.5 py-1 text-center">
                            {ovalStatus ? (
                              <span
                                className={`inline-block rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                                  ovalStatus === 'Normal'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {ovalStatus}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* C) SÜSPANSİYON TESTİ */}
      {showSuspension && (
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
          <div className="flex items-center justify-between bg-slate-900 px-3 py-1.5 text-white">
            <span className="text-[11px] font-black tracking-wider uppercase">
              C) SÜSPANSİYON TESTİ (TUTUNMA %)
            </span>
            <span className="rounded bg-orange-600 px-2 py-0.5 text-[9.5px] font-bold">
              ≥{settings.suspensionThresholds.goodMin} İyi • {settings.suspensionThresholds.fairMin}–
              {settings.suspensionThresholds.goodMin - 1} Orta • &lt;
              {settings.suspensionThresholds.fairMin} Zayıf
            </span>
          </div>

          <div className={`grid gap-2.5 ${compact ? 'p-2.5' : 'p-3.5'} sm:grid-cols-2`}>
            {(isValidNumber(tr.suspension?.frontLeftPct) ||
              isValidNumber(tr.suspension?.frontRightPct)) && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10.5px] font-extrabold text-slate-900">
                    ÖN SÜSPANSİYON
                  </span>
                  <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                    Fark: {frontSuspDiff !== null ? formatTrCompact(frontSuspDiff) : '—'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Ön Sol', val: tr.suspension?.frontLeftPct },
                    { label: 'Ön Sağ', val: tr.suspension?.frontRightPct },
                  ].map((item) => {
                    const st = evaluateSuspensionStatus(item.val, settings);
                    return (
                      <div
                        key={item.label}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                      >
                        <div>
                          <div className="text-[9.5px] font-semibold text-slate-500">
                            {item.label}
                          </div>
                          <div className="text-sm font-black text-slate-900">
                            {isValidNumber(item.val) ? `%${formatTrCompact(item.val)}` : '—'}
                          </div>
                        </div>
                        {st && (
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[9.5px] font-extrabold ${suspBadgeClass(st)}`}
                          >
                            {st}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {(isValidNumber(tr.suspension?.rearLeftPct) ||
              isValidNumber(tr.suspension?.rearRightPct)) && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10.5px] font-extrabold text-slate-900">
                    ARKA SÜSPANSİYON
                  </span>
                  <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                    Fark: {rearSuspDiff !== null ? formatTrCompact(rearSuspDiff) : '—'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Arka Sol', val: tr.suspension?.rearLeftPct },
                    { label: 'Arka Sağ', val: tr.suspension?.rearRightPct },
                  ].map((item) => {
                    const st = evaluateSuspensionStatus(item.val, settings);
                    return (
                      <div
                        key={item.label}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                      >
                        <div>
                          <div className="text-[9.5px] font-semibold text-slate-500">
                            {item.label}
                          </div>
                          <div className="text-sm font-black text-slate-900">
                            {isValidNumber(item.val) ? `%${formatTrCompact(item.val)}` : '—'}
                          </div>
                        </div>
                        {st && (
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[9.5px] font-extrabold ${suspBadgeClass(st)}`}
                          >
                            {st}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* D) GRAFİKLER (Yalnızca yüklenenler görünür) */}
      {showCharts && uploadedCharts.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
          <div className="bg-slate-900 px-3 py-1.5 text-white">
            <span className="text-[11px] font-black tracking-wider uppercase">
              D) TEST CİHAZI GRAFİKLERİ
            </span>
          </div>
          <div
            className={`grid gap-2.5 ${compact ? 'p-2.5' : 'p-3.5'} ${
              uploadedCharts.length === 1
                ? 'grid-cols-1'
                : uploadedCharts.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-2 sm:grid-cols-3'
            }`}
          >
            {uploadedCharts.map(({ key, label }) => (
              <div
                key={key}
                className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1.5"
              >
                <div className="mb-1 text-center text-[9.5px] font-extrabold text-slate-700">
                  {label}
                </div>
                <div className="flex h-28 items-center justify-center overflow-hidden rounded bg-white p-1">
                  <img
                    src={tr.charts?.[key]}
                    alt={label}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
