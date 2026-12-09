import React from 'react';
import type { BrakeTestData, TestReportSettings } from '../types/ekspertiz';
import {
  calculateBrakeDiffPercent,
  DEFAULT_TEST_REPORT_SETTINGS,
  evaluateBrakeDiffStatus,
  formatTrDecimal,
  isValidNumber,
} from '../utils/testReportsEngine';

interface BrakeSchematicSvgProps {
  brake?: BrakeTestData;
  settings?: TestReportSettings;
  compact?: boolean;
}

export const BrakeSchematicSvg: React.FC<BrakeSchematicSvgProps> = ({
  brake,
  settings = DEFAULT_TEST_REPORT_SETTINGS,
  compact = false,
}) => {
  const fl = brake?.frontLeftKn;
  const fr = brake?.frontRightKn;
  const rl = brake?.rearLeftKn;
  const rr = brake?.rearRightKn;

  const frontDiff = calculateBrakeDiffPercent(fl, fr);
  const rearDiff = calculateBrakeDiffPercent(rl, rr);
  const frontStatus = evaluateBrakeDiffStatus(frontDiff, settings);
  const rearStatus = evaluateBrakeDiffStatus(rearDiff, settings);

  const fmtKn = (v?: number | null) =>
    isValidNumber(v) ? `${formatTrDecimal(v, 2)} kN` : '—';

  const statusColor = (s: 'Uygun' | 'Kontrol' | null) =>
    s === 'Uygun'
      ? { bg: '#dcfce7', border: '#16a34a', text: '#166534' }
      : s === 'Kontrol'
        ? { bg: '#fee2e2', border: '#dc2626', text: '#991b1b' }
        : { bg: '#f1f5f9', border: '#94a3b8', text: '#475569' };

  const fCol = statusColor(frontStatus);
  const rCol = statusColor(rearStatus);

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-2">
      <svg
        viewBox="0 0 380 230"
        className={`w-full ${compact ? 'max-h-[165px]' : 'max-h-[220px]'}`}
        aria-label="Araç Üstten Fren Şeması"
      >
        {/* Top-down Car Silhouette (Horizontal: Front on Left or Vertical: Front on Top? Let's use Vertical: Front on Top so Left/Right match driver's perspective!) */}
        {/* Car Body Outline (Front = Top) */}
        <rect
          x="120"
          y="22"
          width="140"
          height="186"
          rx="32"
          fill="#0f172a"
          fillOpacity="0.06"
          stroke="#0f172a"
          strokeWidth="2.5"
        />
        {/* Windshield */}
        <path
          d="M136 62 Q190 48 244 62 L236 86 Q190 78 144 86 Z"
          fill="#0f172a"
          fillOpacity="0.16"
          stroke="#0f172a"
          strokeWidth="1.2"
        />
        {/* Rear Window */}
        <path
          d="M144 156 Q190 164 236 156 L242 178 Q190 186 138 178 Z"
          fill="#0f172a"
          fillOpacity="0.16"
          stroke="#0f172a"
          strokeWidth="1.2"
        />
        {/* Front Direction Indicator */}
        <text
          x="190"
          y="15"
          textAnchor="middle"
          fontSize="9"
          fontWeight="800"
          fill="#ea580c"
          letterSpacing="1"
        >
          ÖN (FRONT)
        </text>

        {/* Front Axle Line */}
        <line x1="106" y1="68" x2="274" y2="68" stroke="#ea580c" strokeWidth="3" />
        {/* Rear Axle Line */}
        <line x1="106" y1="164" x2="274" y2="164" stroke="#ea580c" strokeWidth="3" />
        {/* Center Driveshaft */}
        <line
          x1="190"
          y1="68"
          x2="190"
          y2="164"
          stroke="#64748b"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        {/* 4 Wheels */}
        {/* Front Left Wheel */}
        <rect x="102" y="48" width="16" height="40" rx="4" fill="#0f172a" />
        {/* Front Right Wheel */}
        <rect x="262" y="48" width="16" height="40" rx="4" fill="#0f172a" />
        {/* Rear Left Wheel */}
        <rect x="102" y="144" width="16" height="40" rx="4" fill="#0f172a" />
        {/* Rear Right Wheel */}
        <rect x="262" y="144" width="16" height="40" rx="4" fill="#0f172a" />

        {/* Wheel Value Callout Boxes */}
        {/* Ön Sol */}
        <g transform="translate(8, 44)">
          <rect width="86" height="44" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="43" y="16" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748b">
            ÖN SOL
          </text>
          <text x="43" y="34" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">
            {fmtKn(fl)}
          </text>
        </g>

        {/* Ön Sağ */}
        <g transform="translate(286, 44)">
          <rect width="86" height="44" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="43" y="16" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748b">
            ÖN SAĞ
          </text>
          <text x="43" y="34" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">
            {fmtKn(fr)}
          </text>
        </g>

        {/* Arka Sol */}
        <g transform="translate(8, 140)">
          <rect width="86" height="44" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="43" y="16" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748b">
            ARKA SOL
          </text>
          <text x="43" y="34" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">
            {fmtKn(rl)}
          </text>
        </g>

        {/* Arka Sağ */}
        <g transform="translate(286, 140)">
          <rect width="86" height="44" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="43" y="16" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748b">
            ARKA SAĞ
          </text>
          <text x="43" y="34" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">
            {fmtKn(rr)}
          </text>
        </g>

        {/* Front Axle Diff Badge */}
        <g transform="translate(142, 50)">
          <rect
            width="96"
            height="36"
            rx="8"
            fill={fCol.bg}
            stroke={fCol.border}
            strokeWidth="1.5"
          />
          <text x="48" y="14" textAnchor="middle" fontSize="8" fontWeight="800" fill={fCol.text}>
            ÖN FARK
          </text>
          <text x="48" y="29" textAnchor="middle" fontSize="11" fontWeight="900" fill={fCol.text}>
            {frontDiff !== null ? `%${formatTrDecimal(frontDiff, 2)}` : '—'}{' '}
            {frontStatus ? `(${frontStatus})` : ''}
          </text>
        </g>

        {/* Rear Axle Diff Badge */}
        <g transform="translate(142, 146)">
          <rect
            width="96"
            height="36"
            rx="8"
            fill={rCol.bg}
            stroke={rCol.border}
            strokeWidth="1.5"
          />
          <text x="48" y="14" textAnchor="middle" fontSize="8" fontWeight="800" fill={rCol.text}>
            ARKA FARK
          </text>
          <text x="48" y="29" textAnchor="middle" fontSize="11" fontWeight="900" fill={rCol.text}>
            {rearDiff !== null ? `%${formatTrDecimal(rearDiff, 2)}` : '—'}{' '}
            {rearStatus ? `(${rearStatus})` : ''}
          </text>
        </g>
      </svg>
    </div>
  );
};
