import React, { useMemo } from 'react';
import type {
  DamageRecord,
  ExpertiseReport,
  KmQueryRecord,
  QueryDocumentsData,
  TestReportSettings,
} from '../types/ekspertiz';
import {
  analyzeKmConsistency,
  calculateDamageSummary,
  COMMON_DAMAGE_REASONS,
  createDefaultQueryDocuments,
  isQueryDocumentsEnabledForReport,
  sortKmQueryRecords,
} from '../utils/queryDocumentsEngine';
import {
  AlertTriangle,
  CheckCircle2,
  FileSearch,
  Info,
  Plus,
  Settings2,
  ShieldAlert,
  Trash2,
} from 'lucide-react';

interface QueryDocumentsPanelProps {
  report: ExpertiseReport;
  settings: TestReportSettings;
  onUpdateQueryDocuments: (next: QueryDocumentsData) => void;
  onOpenSettings: () => void;
}

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim().replace(',', '.');
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export const QueryDocumentsPanel: React.FC<QueryDocumentsPanelProps> = ({
  report,
  settings,
  onUpdateQueryDocuments,
  onOpenSettings,
}) => {
  const data: QueryDocumentsData = useMemo(
    () => report.queryDocuments ?? createDefaultQueryDocuments(report.vehicle),
    [report.queryDocuments, report.vehicle]
  );

  const isEnabled = isQueryDocumentsEnabledForReport(report, settings);
  const damageSummary = calculateDamageSummary(data.damageQuery);
  const sortedKmRecords = sortKmQueryRecords(data.kmQueryRecords ?? []);
  const kmAnalysis = analyzeKmConsistency(
    { ...report, queryDocuments: data },
    settings
  );

  const updateData = (patch: Partial<QueryDocumentsData>) => {
    onUpdateQueryDocuments({ ...data, ...patch });
  };

  const updateDamageQuery = (patch: Partial<QueryDocumentsData['damageQuery']>) => {
    updateData({
      damageQuery: {
        ...data.damageQuery,
        ...patch,
      },
    });
  };

  const addDamageRecord = () => {
    const newRec: DamageRecord = {
      id: `dmg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: '',
      reason: '',
      amount: null,
    };
    updateDamageQuery({
      records: [...(data.damageQuery.records ?? []), newRec],
    });
  };

  const updateDamageRecord = (id: string, patch: Partial<DamageRecord>) => {
    updateDamageQuery({
      records: (data.damageQuery.records ?? []).map((r) =>
        r.id === id ? { ...r, ...patch } : r
      ),
    });
  };

  const deleteDamageRecord = (id: string) => {
    updateDamageQuery({
      records: (data.damageQuery.records ?? []).filter((r) => r.id !== id),
    });
  };

  const addKmRecord = () => {
    const newRec: KmQueryRecord = {
      id: `km-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: '',
      vehicleInfo: `${report.vehicle.brand} ${report.vehicle.model}`.trim(),
      km: null,
      plate: report.vehicle.plate,
      modelYear: String(report.vehicle.year || ''),
    };
    updateData({
      kmQueryRecords: [...(data.kmQueryRecords ?? []), newRec],
    });
  };

  const updateKmRecord = (id: string, patch: Partial<KmQueryRecord>) => {
    const updated = (data.kmQueryRecords ?? []).map((r) =>
      r.id === id ? { ...r, ...patch } : r
    );
    updateData({ kmQueryRecords: updated });
  };

  const deleteKmRecord = (id: string) => {
    updateData({
      kmQueryRecords: (data.kmQueryRecords ?? []).filter((r) => r.id !== id),
    });
  };

  const analysisStyle =
    kmAnalysis.level === 'Tutarlı'
      ? {
          box: 'border-emerald-300 bg-emerald-50/70 text-emerald-950',
          badge: 'bg-emerald-600 text-white',
          icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
        }
      : kmAnalysis.level === 'İnceleme gerekli'
        ? {
            box: 'border-amber-300 bg-amber-50/80 text-amber-950',
            badge: 'bg-amber-500 text-white',
            icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
          }
        : {
            box: 'border-red-400 bg-red-50/80 text-red-950',
            badge: 'bg-red-600 text-white',
            icon: <ShieldAlert className="h-5 w-5 text-red-600" />,
          };

  return (
    <div className="space-y-5">
      <datalist id="common-damage-reasons">
        {COMMON_DAMAGE_REASONS.map((r) => (
          <option key={r} value={r} />
        ))}
      </datalist>

      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-orange-500">
            <FileSearch className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                Sorgu Belgeleri (Hasar &amp; KM Sorgusu)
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
              Bu modül tüm paketlerde varsayılan olarak kapalıdır. İsteğe bağlı olarak bu rapor için
              etkinleştirebilirsiniz.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateData({ enabled: !isEnabled })}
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
            Sorgu &amp; KM Eşikleri
          </button>
        </div>
      </div>

      {!isEnabled && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
          <Info className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Sorgu Belgeleri modülü varsayılan olarak kapalıdır. Rapor çıktısına dahil etmek için
            yukarıdaki &ldquo;Bu Raporda Aç&rdquo; butonuna tıklayın.
          </span>
        </div>
      )}

      {/* A) HASAR SORGUSU */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-600 text-xs font-black text-white">
              A
            </span>
            <h3 className="text-sm font-extrabold text-slate-900">
              Hasar Sorgusu (Sigorta Hasar Kayıtları)
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-700">
              Kayıt Sayısı: {damageSummary.count}
            </span>
            <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-bold text-white">
              Toplam: {damageSummary.totalAmount.toLocaleString('tr-TR')} TL
            </span>
            <span
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                settings.showDamageAmountsInReport
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              Raporda Tutarlar: {settings.showDamageAmountsInReport ? 'Açık' : 'Kapalı'}
            </span>
          </div>
        </div>

        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Araç Marka - Model
            </label>
            <input
              type="text"
              value={data.damageQuery.brandModel ?? ''}
              onChange={(e) => updateDamageQuery({ brandModel: e.target.value })}
              placeholder="Örn: Opel Corsa 1.4 Enjoy"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Şasi No (Maskeli Olabilir)
            </label>
            <input
              type="text"
              value={data.damageQuery.vin ?? ''}
              onChange={(e) => updateDamageQuery({ vin: e.target.value.toUpperCase() })}
              placeholder="Örn: W0L0XEP68J4******"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Sorgu Tarihi - Saati
            </label>
            <input
              type="text"
              value={data.damageQuery.queryDateTime ?? ''}
              onChange={(e) => updateDamageQuery({ queryDateTime: e.target.value })}
              placeholder="2026-11-28 12:10"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">Hasar Kayıt Satırları</span>
          <button
            type="button"
            onClick={addDamageRecord}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-orange-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Hasar Satırı Ekle
          </button>
        </div>

        {(data.damageQuery.records ?? []).length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-5 text-center text-xs font-medium text-slate-500">
            Hasar kaydı bulunmamaktadır. (Raporda da &ldquo;Hasar kaydı bulunmamaktadır&rdquo; olarak
            görünür.)
          </div>
        ) : (
          <div className="space-y-2">
            {data.damageQuery.records.map((rec, idx) => (
              <div
                key={rec.id}
                className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 sm:grid-cols-12 sm:items-center"
              >
                <div className="text-xs font-black text-slate-500 sm:col-span-1">
                  #{idx + 1}
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    value={rec.date}
                    onChange={(e) => updateDamageRecord(rec.id, { date: e.target.value })}
                    placeholder="Tarih (GG.AA.YYYY)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    list="common-damage-reasons"
                    value={rec.reason}
                    onChange={(e) => updateDamageRecord(rec.id, { reason: e.target.value })}
                    placeholder="Hasar nedeni (ERP-Çarpma vb.)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    step="any"
                    value={rec.amount ?? ''}
                    onChange={(e) =>
                      updateDamageRecord(rec.id, { amount: parseOptionalNumber(e.target.value) })
                    }
                    placeholder="Tutar (TL)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="flex justify-end sm:col-span-1">
                  <button
                    type="button"
                    onClick={() => deleteDamageRecord(rec.id)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    title="Satırı Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* B) KM SORGUSU */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-600 text-xs font-black text-white">
              B
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">KM Sorgusu</h3>
              <p className="text-[11px] text-slate-500">
                Satırlar tarihe göre otomatik sıralanır ve raporda 1-2-3 diye numaralanır.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addKmRecord}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-orange-700"
          >
            <Plus className="h-3.5 w-3.5" />
            KM Kaydı Ekle
          </button>
        </div>

        {sortedKmRecords.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-5 text-center text-xs text-slate-500">
            Henüz KM sorgusu kaydı eklenmedi.
          </div>
        ) : (
          <div className="space-y-2">
            {sortedKmRecords.map((rec, idx) => (
              <div
                key={rec.id}
                className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 sm:grid-cols-12 sm:items-center"
              >
                <div className="text-xs font-black text-slate-700 sm:col-span-1">
                  {idx + 1}.
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={rec.date}
                    onChange={(e) => updateKmRecord(rec.id, { date: e.target.value })}
                    placeholder="GG.AA.YYYY"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    value={rec.vehicleInfo}
                    onChange={(e) => updateKmRecord(rec.id, { vehicleInfo: e.target.value })}
                    placeholder="Araç bilgisi"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="number"
                    value={rec.km ?? ''}
                    onChange={(e) =>
                      updateKmRecord(rec.id, { km: parseOptionalNumber(e.target.value) })
                    }
                    placeholder="KM"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={rec.plate}
                    onChange={(e) =>
                      updateKmRecord(rec.id, { plate: e.target.value.toUpperCase() })
                    }
                    placeholder="Plaka"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold uppercase text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-1">
                  <input
                    type="text"
                    value={rec.modelYear}
                    onChange={(e) => updateKmRecord(rec.id, { modelYear: e.target.value })}
                    placeholder="Yıl"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div className="flex justify-end sm:col-span-1">
                  <button
                    type="button"
                    onClick={() => deleteKmRecord(rec.id)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    title="Satırı Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* C) KM TUTARLILIK ANALİZİ */}
      <div className={`rounded-2xl border-2 p-5 shadow-xs ${analysisStyle.box}`}>
        <div className="flex flex-col justify-between gap-3 border-b border-black/10 pb-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            {analysisStyle.icon}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-extrabold">KM Tutarlılık Analizi</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${analysisStyle.badge}`}>
                  {kmAnalysis.level}
                </span>
              </div>
              <p className="mt-0.5 text-xs opacity-90">{kmAnalysis.summaryText}</p>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-xs font-bold text-slate-800">
            <input
              type="checkbox"
              checked={data.showKmAnalysisInReport ?? true}
              onChange={(e) => updateData({ showKmAnalysisInReport: e.target.checked })}
              className="h-4 w-4 accent-orange-600"
            />
            Raporda göster
          </label>
        </div>

        <ul className="mt-3 space-y-2 text-xs">
          {kmAnalysis.checks.map((c, i) => (
            <li
              key={c.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-black/10 bg-white/75 px-3 py-2"
            >
              <div>
                <div className="font-bold text-slate-900">
                  {i + 1}. {c.label}
                </div>
                <div className="text-[11px] text-slate-600">{c.detail}</div>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  c.severity === 'danger'
                    ? 'bg-red-100 text-red-800'
                    : c.severity === 'warning'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {c.triggered ? (c.severity === 'danger' ? 'Uyarı' : 'İnceleme') : 'Uygun'}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
