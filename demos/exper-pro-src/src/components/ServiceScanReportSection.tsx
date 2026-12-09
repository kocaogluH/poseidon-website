import React from 'react';
import type { ExpertiseReport } from '../types/ekspertiz';
import { COMPANY_INFO } from '../data/mockReports';
import {
  calculateServiceScanSummary,
  detectOdometerTamperWarning,
  isOdometerRelatedFault,
  resolveServiceScanHeader,
} from '../utils/serviceScanEngine';
import { AlertTriangle } from 'lucide-react';

interface ServiceScanReportSectionProps {
  report: ExpertiseReport;
  compact?: boolean;
}

export const ServiceScanReportSection: React.FC<ServiceScanReportSectionProps> = ({
  report,
  compact = false,
}) => {
  const scan = report.serviceScan;
  if (!scan) return null;

  const defaultFacility = `${COMPANY_INFO.name} — ${COMPANY_INFO.shortAddress}`;
  const header = resolveServiceScanHeader(scan, report.vehicle, defaultFacility);
  const summary = calculateServiceScanSummary(scan);
  const kmWarning = detectOdometerTamperWarning(scan);

  const allFaultRows = (scan.systems ?? []).flatMap((sys) =>
    (sys.faultCodes ?? []).map((fc) => ({
      systemName: sys.systemName || '—',
      ...fc,
    }))
  );

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-4'}>
      {/* 6. ÖZET KUTUSU (Toplam sistem, Tamam, Hatalı) */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-slate-300 bg-slate-900 px-3 py-2 text-white">
          <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-300">
            Toplam Sistem
          </div>
          <div className="text-lg font-black">{summary.totalSystems}</div>
        </div>
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-emerald-900">
          <div className="text-[9.5px] font-bold uppercase tracking-wider text-emerald-700">
            Tamam
          </div>
          <div className="text-lg font-black">{summary.okSystems}</div>
        </div>
        <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-red-900">
          <div className="text-[9.5px] font-bold uppercase tracking-wider text-red-700">
            Hatalı
          </div>
          <div className="text-lg font-black">
            {summary.faultySystems}{' '}
            <span className="text-[10px] font-bold text-red-700">
              ({summary.totalFaultCodes} kod)
            </span>
          </div>
        </div>
      </div>

      {/* 7. EK-5 KM UYARI SİSTEMİ İŞARETİ */}
      {kmWarning.flagged && (
        <div className="flex items-start gap-2 rounded-xl border-2 border-red-500 bg-red-50 px-3 py-2 text-[10.5px] text-red-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <span className="font-black uppercase">EK-5 KM UYARI SİSTEMİ: </span>
            <span>
              Kilometre sayacı ile ilgili hata tespit edildi —{' '}
              {kmWarning.matchedItems.map((m) => `${m.code} (${m.description})`).join(', ')}
            </span>
          </div>
        </div>
      )}

      {/* 1. ÜST BİLGİLER KARTI */}
      <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
        <div className="bg-slate-900 px-3 py-1 text-[10.5px] font-black tracking-wider text-white uppercase">
          TARAMA ÜST BİLGİLERİ
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 p-2.5 text-[10.5px] sm:grid-cols-3">
          <div>
            <span className="font-bold text-slate-500">Araç: </span>
            <span className="font-extrabold text-slate-900">{header.vehicleName || '—'}</span>
          </div>
          <div>
            <span className="font-bold text-slate-500">Plaka: </span>
            <span className="font-extrabold text-slate-900">{header.plate || '—'}</span>
          </div>
          <div>
            <span className="font-bold text-slate-500">Motor Kodu: </span>
            <span className="font-mono font-bold text-slate-900">
              {header.engineCode || '—'}
            </span>
          </div>
          <div>
            <span className="font-bold text-slate-500">VIN: </span>
            <span className="font-mono font-semibold text-slate-900">{header.vin || '—'}</span>
          </div>
          <div>
            <span className="font-bold text-slate-500">Kilometre: </span>
            <span className="font-bold text-slate-900">
              {typeof header.km === 'number' ? `${header.km.toLocaleString('tr-TR')} km` : '—'}
            </span>
          </div>
          <div>
            <span className="font-bold text-slate-500">Tarih / Saat: </span>
            <span className="font-semibold text-slate-900">{header.scanDateTime || '—'}</span>
          </div>
          <div className="col-span-2 sm:col-span-3">
            <span className="font-bold text-slate-500">Yürüten Yer: </span>
            <span className="font-semibold text-slate-800">{header.facility || '—'}</span>
          </div>
        </div>
      </div>

      {/* 2. SİSTEM TABLOSU */}
      {(scan.systems?.length ?? 0) > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
          <div className="bg-slate-900 px-3 py-1 text-[10.5px] font-black tracking-wider text-white uppercase">
            SİSTEM TARAMA SONUÇLARI
          </div>
          <table className="w-full border-collapse text-[10.5px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="border-b border-slate-200 px-2.5 py-1 text-left font-extrabold">
                  Sistem Adı
                </th>
                <th className="border-b border-slate-200 px-2.5 py-1 text-center font-extrabold">
                  Model Yılı Aralığı
                </th>
                <th className="border-b border-slate-200 px-2.5 py-1 text-center font-extrabold">
                  Durum
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {scan.systems.map((sys) => {
                const count = sys.faultCodes?.length ?? 0;
                return (
                  <tr key={sys.id}>
                    <td className="px-2.5 py-1 font-bold text-slate-900">
                      {sys.systemName || '—'}
                    </td>
                    <td className="px-2.5 py-1 text-center text-slate-700">
                      {sys.modelYearRange || '—'}
                    </td>
                    <td className="px-2.5 py-1 text-center">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-[9.5px] font-extrabold ${
                          count === 0
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {count === 0 ? 'Tamam' : `Hata sayısı: ${count}`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. HATA KODU TABLOSU */}
      {allFaultRows.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
          <div className="bg-orange-600 px-3 py-1 text-[10.5px] font-black tracking-wider text-white uppercase">
            TESPİT EDİLEN HATA KODLARI ({allFaultRows.length})
          </div>
          <table className="w-full border-collapse text-[10px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="border-b border-slate-200 px-2 py-1 text-left font-extrabold">
                  Sistem
                </th>
                <th className="border-b border-slate-200 px-2 py-1 text-left font-extrabold">
                  Kod
                </th>
                <th className="border-b border-slate-200 px-2 py-1 text-left font-extrabold">
                  Tanım
                </th>
                <th className="border-b border-slate-200 px-2 py-1 text-center font-extrabold">
                  Koşul
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allFaultRows.map((row) => {
                const kmFlag = isOdometerRelatedFault(row.code, row.description);
                return (
                  <tr key={row.id} className={kmFlag ? 'bg-red-50/60' : ''}>
                    <td className="px-2 py-1 font-bold text-slate-800">{row.systemName}</td>
                    <td className="px-2 py-1 font-mono font-black text-slate-900">
                      {row.code || '—'}
                    </td>
                    <td className="px-2 py-1 text-slate-800">
                      {row.description || '—'}
                      {kmFlag && (
                        <span className="ml-1.5 inline-block rounded bg-red-600 px-1 py-0.5 text-[8.5px] font-black text-white">
                          EK-5 KM
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-1 text-center font-semibold text-slate-700">
                      {row.condition || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 4 & 5. ODOMETRE BİLGİLERİ & MEKANİKÇİ İMZA */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-300 bg-slate-50/70 p-2.5 text-[10.5px]">
          <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-900">
            Odometre Bilgileri
          </div>
          <div className="flex items-center justify-between py-0.5">
            <span className="text-slate-600">Mevcut Odometre Okuması:</span>
            <span className="font-black text-slate-900">
              {typeof scan.currentOdometerKm === 'number'
                ? `${scan.currentOdometerKm.toLocaleString('tr-TR')} km`
                : '—'}
            </span>
          </div>
          <div className="flex items-center justify-between py-0.5">
            <span className="text-slate-600">Seyahat Mesafesi:</span>
            <span className="font-black text-slate-900">
              {typeof scan.tripDistanceKm === 'number'
                ? `${scan.tripDistanceKm.toLocaleString('tr-TR')} km`
                : '—'}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-300 bg-slate-50/70 p-2.5 text-[10.5px]">
          <div>
            <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-900">
              Mekanikçi &amp; İmza
            </div>
            <div>
              <span className="text-slate-600">Mekanikçi Adı: </span>
              <span className="font-extrabold text-slate-900">
                {scan.mechanicName || report.vehicle.expertName || '—'}
              </span>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-dashed border-slate-300 pt-1.5">
            <span className="text-[9.5px] font-bold text-slate-500">İmza / Kaşe:</span>
            <span className="font-serif italic font-semibold text-slate-800">
              {scan.signatureText || '___________________'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
