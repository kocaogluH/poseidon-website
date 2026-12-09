import React from 'react';
import type { CompanyProfile, VehicleInfo } from '../types/ekspertiz';
import { DEFAULT_COMPANY_PROFILE } from '../data/mockReports';
import { computeVerificationCode } from '../utils/reportModules';

interface A4ReportSheetProps {
  pageTitle: string;
  pageSubtitle?: string;
  pageNumber: number;
  totalPages: number;
  vehicle: VehicleInfo;
  formattedDate: string;
  orangeBorderMm: number;
  safeMarginMm: number;
  useLeftEdgeStrip?: boolean;
  hideFooter?: boolean;
  companyProfile?: CompanyProfile;
  verificationCode?: string;
  children: React.ReactNode;
}

const DeterministicQrSvg: React.FC<{ code: string }> = ({ code }) => {
  const size = 15;
  const cells: boolean[][] = [];
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash = Math.imul(hash ^ code.charCodeAt(i), 16777619);
  }
  const isFinder = (r: number, c: number) =>
    (r < 4 && c < 4) || (r < 4 && c >= size - 4) || (r >= size - 4 && c < 4);

  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c)) {
        const rr = r >= size - 4 ? r - (size - 4) : r;
        const cc = c >= size - 4 ? c - (size - 4) : c;
        const onOuter = rr === 0 || rr === 3 || cc === 0 || cc === 3;
        const onInner = (rr === 1 || rr === 2) && (cc === 1 || cc === 2);
        row.push(onOuter || (onInner && !(rr === 1 && cc === 2)));
      } else {
        const bit = ((hash >>> ((r * size + c) % 29)) ^ (r * 7 + c * 13)) & 1;
        row.push(bit === 1);
      }
    }
    cells.push(row);
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-8 w-8">
      <rect width={size} height={size} fill="#ffffff" />
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" /> : null
        )
      )}
    </svg>
  );
};

export const A4ReportSheet: React.FC<A4ReportSheetProps> = ({
  pageTitle,
  pageSubtitle,
  pageNumber,
  totalPages,
  vehicle,
  formattedDate,
  orangeBorderMm,
  safeMarginMm,
  useLeftEdgeStrip = false,
  hideFooter = false,
  companyProfile = DEFAULT_COMPANY_PROFILE,
  verificationCode,
  children,
}) => {
  const isOrange = companyProfile.reportAccentTheme === 'orange';
  const borderColor = isOrange ? '#ea580c' : '#0b192c';
  const stripBgClass = isOrange ? 'bg-orange-600' : 'bg-[#0b192c]';
  const accentTextClass = isOrange ? 'text-orange-600' : 'text-sky-600';
  const badgeBgClass = isOrange ? 'bg-orange-600' : 'bg-sky-700';
  const code = verificationCode || computeVerificationCode(vehicle);
  const igText = companyProfile.instagram?.startsWith('@')
    ? companyProfile.instagram
    : `@${companyProfile.instagram || 'poseidoneksperpro'}`;

  return (
    <div
      className="a4-sheet relative flex flex-col justify-between bg-white text-slate-900 shadow-lg"
      style={{
        width: '210mm',
        minHeight: '297mm',
        borderStyle: 'solid',
        borderColor,
        borderTopWidth: `${orangeBorderMm}mm`,
        borderRightWidth: `${orangeBorderMm}mm`,
        borderBottomWidth: `${orangeBorderMm}mm`,
        borderLeftWidth: useLeftEdgeStrip ? '0mm' : `${orangeBorderMm}mm`,
        padding: useLeftEdgeStrip
          ? `${safeMarginMm}mm ${safeMarginMm}mm ${safeMarginMm}mm ${Math.max(safeMarginMm + 11, 16)}mm`
          : `${safeMarginMm}mm`,
      }}
    >
      {/* Sol Kenar Dikey Kurumsal Şerit */}
      {useLeftEdgeStrip && (
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 flex w-9 flex-col items-center justify-between py-3 select-none">
          <div className={`flex h-[56%] w-full items-center justify-center ${stripBgClass}`}>
            <div className="flex items-center gap-1.5 whitespace-nowrap text-[11px] font-bold text-white [writing-mode:vertical-rl]">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-white text-[8px]">
                ◎
              </span>
              {igText}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 py-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-1.5 w-10 -rotate-[28deg] ${isOrange ? 'bg-orange-600' : 'bg-sky-600'}`}
              />
            ))}
          </div>

          <div className="flex flex-1 items-center justify-center py-2">
            <span
              className={`whitespace-nowrap text-[13px] font-extrabold tracking-wide [writing-mode:vertical-rl] ${
                isOrange ? 'text-amber-600' : 'text-slate-800'
              }`}
            >
              {companyProfile.shortName || companyProfile.companyName}
            </span>
          </div>

          <div className={`h-[11%] w-full ${stripBgClass}`} />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-2">
        <div className="flex flex-1 flex-col">
          {/* Unified Corporate Header Strip */}
          <div className="flex items-center justify-between gap-3 border-b-2 border-slate-900 pb-2">
            <div className="flex items-center gap-2.5">
              <img
                src={companyProfile.logoDataUrl || './poseidon-seal.png'}
                alt="Logo"
                className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-black tracking-tight text-slate-900 uppercase">
                    {companyProfile.companyName}{' '}
                    <span className={accentTextClass}>
                      {companyProfile.branchLocation ? `• ${companyProfile.branchLocation}` : ''}
                    </span>
                  </span>
                  <span className="rounded bg-slate-900 px-2 py-0.5 text-[9.5px] font-bold text-white">
                    {vehicle.packageType}
                  </span>
                </div>
                <div className="mt-0.5 text-xs font-black tracking-wider text-slate-800 uppercase">
                  {pageTitle}
                  {pageSubtitle ? (
                    <span className="ml-2 text-[10px] font-bold text-slate-500">
                      ({pageSubtitle})
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="text-right text-[10px] leading-tight">
                <div className="font-black text-slate-900">
                  Sıra № {vehicle.serialNo ?? 6869} • {vehicle.plate || '—'}
                </div>
                <div className="font-semibold text-slate-500">
                  {formattedDate} • {vehicle.reportNo} • #{code}
                </div>
                <div className={`mt-0.5 inline-block rounded px-2 py-0.5 text-[9.5px] font-black text-white ${badgeBgClass}`}>
                  Sayfa {pageNumber} / {totalPages}
                </div>
              </div>
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white p-1"
                title={`Doğrulama Kodu: ${code}`}
              >
                <DeterministicQrSvg code={code} />
              </div>
            </div>
          </div>

          {/* Page Body */}
          <div className="mt-2.5 flex flex-1 flex-col justify-between">{children}</div>
        </div>

        {/* Unified Compact Footer */}
        {!hideFooter && (
          <div className="mt-2 flex items-end justify-between border-t border-slate-300 pt-1.5 text-[9.5px]">
            <div className="space-y-0.5">
              <div className="inline-block rounded bg-slate-900 px-2 py-0.5 font-bold text-white">
                {companyProfile.companyName}
              </div>
              <div className="text-[11px] font-extrabold text-slate-900">
                Gsm : {companyProfile.phone}
              </div>
            </div>

            <div className="text-right space-y-0.5">
              <div className="text-[10px] font-bold text-slate-700">
                EKSPERTİZİ TALEP EDEN:{' '}
                <span className="font-black uppercase text-slate-900">
                  {vehicle.buyerName || vehicle.customerName || '—'}
                </span>
              </div>
              <div className={`text-[9.5px] font-black ${accentTextClass}`}>
                {companyProfile.tseFooter}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
