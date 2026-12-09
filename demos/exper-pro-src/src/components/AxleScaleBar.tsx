import React from 'react';
import type { TestReportSettings } from '../types/ekspertiz';
import {
  DEFAULT_TEST_REPORT_SETTINGS,
  evaluateAxleStatus,
  formatTrCompact,
  isValidNumber,
} from '../utils/testReportsEngine';

interface AxleScaleBarProps {
  label: string;
  value?: number | null;
  settings?: TestReportSettings;
  compact?: boolean;
}

export const AxleScaleBar: React.FC<AxleScaleBarProps> = ({
  label,
  value,
  settings = DEFAULT_TEST_REPORT_SETTINGS,
  compact = false,
}) => {
  const status = evaluateAxleStatus(value, settings);
  const { okMax, normalMax } = settings.axleThresholds;

  // Map 0..100 onto percentage width; clamp marker between 0 and 100
  const clamped = isValidNumber(value) ? Math.max(0, Math.min(100, value)) : null;

  // Segment widths on a 0..100 scale
  const okWidth = Math.max(0, Math.min(100, okMax));
  const normalWidth = Math.max(0, Math.min(100 - okWidth, normalMax - okMax));
  const controlWidth = Math.max(0, 100 - okWidth - normalWidth);

  const badgeClass =
    status === 'Uygun'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
      : status === 'Normal'
        ? 'bg-amber-100 text-amber-800 border-amber-300'
        : status === 'Kontrol'
          ? 'bg-red-100 text-red-800 border-red-300'
          : 'bg-slate-100 text-slate-500 border-slate-200';

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white ${
        compact ? 'p-2.5' : 'p-3.5'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-slate-500 uppercase tracking-wider`}>
            {label}
          </div>
          <div className={`${compact ? 'text-base' : 'text-xl'} font-black text-slate-900`}>
            {isValidNumber(value) ? `${formatTrCompact(value)} ${settings.axleUnit}` : '—'}
          </div>
        </div>
        <div
          className={`rounded-lg border px-2.5 py-1 ${
            compact ? 'text-[10px]' : 'text-xs'
          } font-extrabold ${badgeClass}`}
        >
          Kriter: {status ?? '—'}
        </div>
      </div>

      {/* 0–7–12–100 Colored Scale Bar */}
      <div className={compact ? 'mt-2.5' : 'mt-3.5'}>
        <div className="relative h-3 w-full overflow-visible rounded-full bg-slate-100">
          <div className="flex h-full w-full overflow-hidden rounded-full">
            <div
              style={{ width: `${okWidth}%` }}
              className="h-full bg-emerald-500"
              title={`0–${okMax}: Uygun`}
            />
            <div
              style={{ width: `${normalWidth}%` }}
              className="h-full bg-amber-400"
              title={`${okMax}–${normalMax}: Normal`}
            />
            <div
              style={{ width: `${controlWidth}%` }}
              className="h-full bg-red-500"
              title={`${normalMax}–100: Kontrol`}
            />
          </div>

          {/* Value Marker */}
          {clamped !== null && (
            <div
              style={{ left: `${clamped}%` }}
              className="absolute -top-1.5 -translate-x-1/2 flex flex-col items-center"
            >
              <div className="h-6 w-1.5 rounded-full border border-white bg-slate-900 shadow-sm" />
            </div>
          )}
        </div>

        {/* Scale Ticks: 0, 7, 12, 100 */}
        <div className="relative mt-1 h-3.5 text-[9px] font-bold text-slate-500">
          <span className="absolute left-0">0</span>
          <span
            style={{ left: `${okWidth}%` }}
            className="absolute -translate-x-1/2 text-emerald-700"
          >
            {okMax}
          </span>
          <span
            style={{ left: `${okWidth + normalWidth}%` }}
            className="absolute -translate-x-1/2 text-amber-700"
          >
            {normalMax}
          </span>
          <span className="absolute right-0 text-red-700">100</span>
        </div>
      </div>
    </div>
  );
};
