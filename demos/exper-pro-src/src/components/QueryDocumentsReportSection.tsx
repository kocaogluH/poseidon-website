import React from 'react';
import type { ExpertiseReport, TestReportSettings } from '../types/ekspertiz';
import {
  analyzeKmConsistency,
  calculateDamageSummary,
  sortKmQueryRecords,
} from '../utils/queryDocumentsEngine';
import { DEFAULT_TEST_REPORT_SETTINGS } from '../utils/testReportsEngine';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface QueryDocumentsReportSectionProps {
  report: ExpertiseReport;
  settings?: TestReportSettings;
  compact?: boolean;
}

export const QueryDocumentsReportSection: React.FC<QueryDocumentsReportSectionProps> = ({
  report,
  settings = DEFAULT_TEST_REPORT_SETTINGS,
  compact = false,
}) => {
  const qd = report.queryDocuments;
  if (!qd) return null;

  const showAmounts = Boolean(settings.showDamageAmountsInReport);
  const damageSummary = calculateDamageSummary(qd.damageQuery);
  const sortedKm = sortKmQueryRecords(qd.kmQueryRecords ?? []);
  const showKmAnalysis = qd.showKmAnalysisInReport ?? true;
  const kmAnalysis = showKmAnalysis ? analyzeKmConsistency(report, settings) : null;

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-4'}>
      {/* A) HASAR SORGUSU */}
      <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
        <div className="flex items-center justify-between bg-slate-900 px-3 py-1.5 text-white">
          <span className="text-[11px] font-black tracking-wider uppercase">
            A) HASAR SORGUSU (SİGORTA HASAR KAYITLARI)
          </span>
          <div className="flex items-center gap-2 text-[9.5px] font-bold">
            <span className="rounded bg-orange-600 px-2 py-0.5">
              Kayıt Sayısı: {damageSummary.count}
            </span>
            {showAmounts && damageSummary.count > 0 && (
              <span className="rounded bg-white/15 px-2 py-0.5">
                Toplam: {damageSummary.totalAmount.toLocaleString('tr-TR')} TL
              </span>
            )}
          </div>
        </div>

        <div className={compact ? 'p-2.5' : 'p-3.5'}>
          <div className="mb-2 grid grid-cols-1 gap-x-4 gap-y-1 text-[10.5px] sm:grid-cols-3">
            <div>
              <span className="font-bold text-slate-500">Marka - Model: </span>
              <span className="font-extrabold text-slate-900">
                {qd.damageQuery.brandModel || `${report.vehicle.brand} ${report.vehicle.model}` || '—'}
              </span>
            </div>
            <div>
              <span className="font-bold text-slate-500">Şasi No: </span>
              <span className="font-mono font-semibold text-slate-900">
                {qd.damageQuery.vin || report.vehicle.vin || '—'}
              </span>
            </div>
            <div>
              <span className="font-bold text-slate-500">Sorgu Tarihi / Saati: </span>
              <span className="font-semibold text-slate-900">
                {qd.damageQuery.queryDateTime || '—'}
              </span>
            </div>
          </div>

          {damageSummary.count === 0 ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-center text-[11px] font-bold text-emerald-800">
              Hasar kaydı bulunmamaktadır
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full border-collapse text-[10.5px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="w-10 border-b border-slate-200 px-2 py-1 text-center font-extrabold">
                      #
                    </th>
                    <th className="border-b border-slate-200 px-2.5 py-1 text-left font-extrabold">
                      Hasar Tarihi
                    </th>
                    <th className="border-b border-slate-200 px-2.5 py-1 text-left font-extrabold">
                      Hasar Nedeni
                    </th>
                    {showAmounts && (
                      <th className="border-b border-slate-200 px-2.5 py-1 text-right font-extrabold">
                        Tutar
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {qd.damageQuery.records.map((rec, i) => (
                    <tr key={rec.id}>
                      <td className="px-2 py-1 text-center font-bold text-slate-500">{i + 1}</td>
                      <td className="px-2.5 py-1 font-semibold text-slate-900">
                        {rec.date || '—'}
                      </td>
                      <td className="px-2.5 py-1 text-slate-800">{rec.reason || '—'}</td>
                      {showAmounts && (
                        <td className="px-2.5 py-1 text-right font-bold text-slate-900">
                          {typeof rec.amount === 'number'
                            ? `${rec.amount.toLocaleString('tr-TR')} TL`
                            : '—'}
                        </td>
                      )}
                    </tr>
                  ))}
                  {showAmounts && (
                    <tr className="bg-slate-50 font-extrabold text-slate-900">
                      <td colSpan={3} className="border-t border-slate-200 px-2.5 py-1 text-right">
                        Toplam Tutar ({damageSummary.count} kayıt):
                      </td>
                      <td className="border-t border-slate-200 px-2.5 py-1 text-right">
                        {damageSummary.totalAmount.toLocaleString('tr-TR')} TL
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* B) KM SORGUSU */}
      <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
        <div className="flex items-center justify-between bg-slate-900 px-3 py-1.5 text-white">
          <span className="text-[11px] font-black tracking-wider uppercase">
            B) KM SORGUSU (TARİH SIRALI)
          </span>
          <span className="rounded bg-orange-600 px-2 py-0.5 text-[9.5px] font-bold">
            {sortedKm.length} Kayıt
          </span>
        </div>

        <div className={compact ? 'p-2.5' : 'p-3.5'}>
          {sortedKm.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-[11px] font-medium text-slate-500">
              KM sorgusu kaydı girilmedi.
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full border-collapse text-[10.5px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="w-10 border-b border-slate-200 px-2 py-1 text-center font-extrabold">
                      No
                    </th>
                    <th className="border-b border-slate-200 px-2.5 py-1 text-left font-extrabold">
                      Tarih
                    </th>
                    <th className="border-b border-slate-200 px-2.5 py-1 text-left font-extrabold">
                      Araç Bilgisi
                    </th>
                    <th className="border-b border-slate-200 px-2.5 py-1 text-right font-extrabold">
                      KM
                    </th>
                    <th className="border-b border-slate-200 px-2.5 py-1 text-center font-extrabold">
                      Plaka
                    </th>
                    <th className="border-b border-slate-200 px-2.5 py-1 text-center font-extrabold">
                      Model Yılı
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedKm.map((rec, i) => (
                    <tr key={rec.id}>
                      <td className="px-2 py-1 text-center font-black text-slate-700">{i + 1}</td>
                      <td className="px-2.5 py-1 font-semibold text-slate-900">
                        {rec.date || '—'}
                      </td>
                      <td className="px-2.5 py-1 text-slate-800">{rec.vehicleInfo || '—'}</td>
                      <td className="px-2.5 py-1 text-right font-black text-slate-900">
                        {typeof rec.km === 'number' ? rec.km.toLocaleString('tr-TR') : '—'}
                      </td>
                      <td className="px-2.5 py-1 text-center font-bold text-slate-800">
                        {rec.plate || '—'}
                      </td>
                      <td className="px-2.5 py-1 text-center text-slate-700">
                        {rec.modelYear || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* C) KM TUTARLILIK ANALİZİ */}
      {kmAnalysis && (
        <div
          className={`overflow-hidden rounded-xl border-2 p-3 ${
            kmAnalysis.level === 'Tutarlı'
              ? 'border-emerald-400 bg-emerald-50/70 text-emerald-950'
              : kmAnalysis.level === 'İnceleme gerekli'
                ? 'border-amber-400 bg-amber-50/80 text-amber-950'
                : 'border-red-500 bg-red-50/80 text-red-950'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-1.5">
            <div className="flex items-center gap-2">
              {kmAnalysis.level === 'Tutarlı' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : kmAnalysis.level === 'İnceleme gerekli' ? (
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-red-600" />
              )}
              <span className="text-[11px] font-black uppercase tracking-wider">
                KM TUTARLILIK ANALİZİ
              </span>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-black text-white ${
                kmAnalysis.level === 'Tutarlı'
                  ? 'bg-emerald-600'
                  : kmAnalysis.level === 'İnceleme gerekli'
                    ? 'bg-amber-500'
                    : 'bg-red-600'
              }`}
            >
              {kmAnalysis.level}
            </span>
          </div>

          <p className="mt-1.5 text-[10.5px] font-medium">{kmAnalysis.summaryText}</p>

          <ul className="mt-2 space-y-1 text-[10px]">
            {kmAnalysis.checks
              .filter((c) => c.triggered)
              .map((c) => (
                <li
                  key={c.id}
                  className="rounded border border-black/10 bg-white/80 px-2 py-1 font-semibold text-slate-900"
                >
                  • {c.detail}
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
};
