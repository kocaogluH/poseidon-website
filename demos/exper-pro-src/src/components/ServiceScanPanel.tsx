import React, { useMemo } from 'react';
import type {
  DtcSuggestion,
  ExpertiseReport,
  ServiceScanData,
  ServiceScanFaultCode,
  ServiceScanSystem,
  TestReportSettings,
} from '../types/ekspertiz';
import { COMPANY_INFO } from '../data/mockReports';
import {
  calculateServiceScanSummary,
  COMMON_SYSTEM_NAMES,
  createDefaultServiceScan,
  createEmptyServiceScanSystem,
  DEFAULT_SERVICE_SCAN_PACKAGE_DEFAULTS,
  detectOdometerTamperWarning,
  isOdometerRelatedFault,
  isServiceScanEnabledForReport,
  resolveServiceScanHeader,
} from '../utils/serviceScanEngine';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Cpu,
  Info,
  Plus,
  RefreshCw,
  Settings2,
  Trash2,
  XCircle,
} from 'lucide-react';

interface ServiceScanPanelProps {
  report: ExpertiseReport;
  settings: TestReportSettings;
  dtcSuggestions: DtcSuggestion[];
  onSaveDtcSuggestion: (item: DtcSuggestion) => void;
  onUpdateServiceScan: (next: ServiceScanData) => void;
  onOpenSettings: () => void;
}

function parseOptionalInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export const ServiceScanPanel: React.FC<ServiceScanPanelProps> = ({
  report,
  settings,
  dtcSuggestions,
  onSaveDtcSuggestion,
  onUpdateServiceScan,
  onOpenSettings,
}) => {
  const defaultFacility = `${COMPANY_INFO.name} — ${COMPANY_INFO.shortAddress}`;

  const data: ServiceScanData = useMemo(
    () =>
      report.serviceScan ??
      createDefaultServiceScan(report.vehicle, defaultFacility),
    [report.serviceScan, report.vehicle, defaultFacility]
  );

  const header = resolveServiceScanHeader(data, report.vehicle, defaultFacility);
  const summary = calculateServiceScanSummary(data);
  const kmWarning = detectOdometerTamperWarning(data);
  const isEnabled = isServiceScanEnabledForReport(report, settings);
  const packageDefault =
    (settings.serviceScanPackageDefaults ?? DEFAULT_SERVICE_SCAN_PACKAGE_DEFAULTS)[
      report.vehicle.packageType
    ] ?? true;

  const updateScan = (patch: Partial<ServiceScanData>) => {
    onUpdateServiceScan({
      ...data,
      ...patch,
    });
  };

  const syncFromCover = () => {
    updateScan({
      vehicleName: `${report.vehicle.brand} ${report.vehicle.model}`.trim(),
      plate: report.vehicle.plate,
      vin: report.vehicle.vin,
      km: report.vehicle.km,
      currentOdometerKm: report.vehicle.km,
    });
  };

  const addSystem = (presetName = '') => {
    updateScan({
      systems: [...(data.systems ?? []), createEmptyServiceScanSystem(presetName)],
    });
  };

  const duplicateSystem = (sys: ServiceScanSystem) => {
    const copy: ServiceScanSystem = {
      ...sys,
      id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      systemName: sys.systemName ? `${sys.systemName} (Kopya)` : '',
      faultCodes: sys.faultCodes.map((fc) => ({
        ...fc,
        id: `fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      })),
    };
    updateScan({
      systems: [...(data.systems ?? []), copy],
    });
  };

  const deleteSystem = (id: string) => {
    updateScan({
      systems: (data.systems ?? []).filter((s) => s.id !== id),
    });
  };

  const updateSystem = (id: string, patch: Partial<ServiceScanSystem>) => {
    updateScan({
      systems: (data.systems ?? []).map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const addFaultCode = (systemId: string) => {
    const sys = (data.systems ?? []).find((s) => s.id === systemId);
    if (!sys) return;
    const newFc: ServiceScanFaultCode = {
      id: `fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code: '',
      description: '',
      condition: 'Aktif',
    };
    updateSystem(systemId, {
      faultCodes: [...(sys.faultCodes ?? []), newFc],
    });
  };

  const updateFaultCode = (
    systemId: string,
    faultId: string,
    patch: Partial<ServiceScanFaultCode>
  ) => {
    const sys = (data.systems ?? []).find((s) => s.id === systemId);
    if (!sys) return;

    const updatedFaults = (sys.faultCodes ?? []).map((fc) => {
      if (fc.id !== faultId) return fc;
      const merged = { ...fc, ...patch };

      // Autocomplete description & defaultCondition when code matches dictionary
      if (patch.code !== undefined) {
        const norm = patch.code.trim().toUpperCase();
        const match = dtcSuggestions.find((d) => d.code.toUpperCase() === norm);
        if (match && !fc.description.trim()) {
          merged.description = match.description;
          if (match.defaultCondition && (!fc.condition || fc.condition === 'Aktif')) {
            merged.condition = match.defaultCondition;
          }
        }
      }
      return merged;
    });

    updateSystem(systemId, { faultCodes: updatedFaults });
  };

  const commitFaultToLibrary = (fc: ServiceScanFaultCode) => {
    const code = fc.code.trim().toUpperCase();
    const desc = fc.description.trim();
    if (code.length >= 3 && desc.length >= 2) {
      onSaveDtcSuggestion({
        code,
        description: desc,
        defaultCondition: fc.condition.trim() || 'Aktif',
      });
    }
  };

  const deleteFaultCode = (systemId: string, faultId: string) => {
    const sys = (data.systems ?? []).find((s) => s.id === systemId);
    if (!sys) return;
    updateSystem(systemId, {
      faultCodes: (sys.faultCodes ?? []).filter((fc) => fc.id !== faultId),
    });
  };

  return (
    <div className="space-y-5">
      {/* Autocomplete datalists */}
      <datalist id="service-scan-system-names">
        {COMMON_SYSTEM_NAMES.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <datalist id="service-scan-dtc-codes">
        {dtcSuggestions.map((d) => (
          <option key={d.code} value={d.code}>
            {d.description}
          </option>
        ))}
      </datalist>

      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-orange-500">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                Servis Scan (OBD / Sistem Tarama)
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
              (Varsayılan: {packageDefault ? 'Açık' : 'Kapalı'}). Sık kullanılan hata kodları
              otomatik tamamlanır ve yeni kodlar öneri listesine kaydedilir.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateScan({ enabled: !isEnabled })}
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
            Paket Ayarları
          </button>
        </div>
      </div>

      {!isEnabled && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
          <Info className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>{report.vehicle.packageType}</strong> paketi için Servis Scan modülü varsayılan
            olarak kapalıdır. İsterseniz yukarıdaki &ldquo;Bu Raporda Aç&rdquo; butonu ile
            etkinleştirebilirsiniz.
          </span>
        </div>
      )}

      {/* Summary Boxes + Ek-5 KM Warning */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Toplam Sistem
          </div>
          <div className="mt-1 text-2xl font-black text-slate-900">{summary.totalSystems}</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Tamam
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-2xl font-black text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
            {summary.okSystems}
          </div>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50/60 p-3.5 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-red-700">
            Hatalı Sistem
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-2xl font-black text-red-700">
            <XCircle className="h-5 w-5" />
            {summary.faultySystems}
          </div>
        </div>
        <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-3.5 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-700">
            Toplam Hata Kodu
          </div>
          <div className="mt-1 text-2xl font-black text-orange-700">
            {summary.totalFaultCodes}
          </div>
        </div>
      </div>

      {kmWarning.flagged && (
        <div className="flex items-start gap-3 rounded-2xl border-2 border-red-500 bg-red-50 p-4 text-red-900 shadow-xs">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div className="text-xs">
            <div className="font-black uppercase tracking-wide text-red-800">
              EK-5 KM UYARI SİSTEMİ İŞARETLENDİ
            </div>
            <p className="mt-0.5 text-red-800">
              Kilometre sayacı ile ilgili hata kodu tespit edildi:{' '}
              {kmWarning.matchedItems
                .map((m) => `${m.code} (${m.systemName}: ${m.description})`)
                .join(', ')}
              . Rapor özetinde ve Servis Scan sayfasında KM uyarısı olarak vurgulanacaktır.
            </p>
          </div>
        </div>
      )}

      {/* 1. ÜST BİLGİLER */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h3 className="text-sm font-extrabold text-slate-900">1. Tarama Üst Bilgileri</h3>
          <button
            type="button"
            onClick={syncFromCover}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <RefreshCw className="h-3.5 w-3.5 text-orange-600" />
            Plaka / VIN / KM Kapaktan Senkronize Et
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Araç (Marka - Model - Seri)
            </label>
            <input
              type="text"
              value={header.vehicleName}
              onChange={(e) => updateScan({ vehicleName: e.target.value })}
              placeholder="Örn: Mercedes Sprinter 316 CDI"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Plaka</label>
            <input
              type="text"
              value={header.plate}
              onChange={(e) => updateScan({ plate: e.target.value.toUpperCase() })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold uppercase text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Motor Kodu</label>
            <input
              type="text"
              value={header.engineCode}
              onChange={(e) => updateScan({ engineCode: e.target.value.toUpperCase() })}
              placeholder="Örn: OM651 / CZDA"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Şasi Numarası (VIN)
            </label>
            <input
              type="text"
              value={header.vin}
              onChange={(e) => updateScan({ vin: e.target.value.toUpperCase() })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Kilometre Durumu (km)
            </label>
            <input
              type="number"
              value={header.km ?? ''}
              onChange={(e) => updateScan({ km: parseOptionalInt(e.target.value) })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Tarih ve Saat
            </label>
            <input
              type="text"
              value={header.scanDateTime}
              onChange={(e) => updateScan({ scanDateTime: e.target.value })}
              placeholder="2026-11-28 12:00"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Yürüten Yer
            </label>
            <input
              type="text"
              value={header.facility}
              onChange={(e) => updateScan({ facility: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 2 & 3. SİSTEM TABLOSU & HATA KODU TABLOSU */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              2. Sistem Tablosu &amp; Hata Kodları
            </h3>
            <p className="text-[11px] text-slate-500">
              Hata kodu eklendikçe sistem durumu otomatik &ldquo;Hata sayısı: N&rdquo; olur; hata
              kodu yoksa &ldquo;Tamam&rdquo; görünür.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => addSystem('')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-orange-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Yeni Sistem Ekle
            </button>
          </div>
        </div>

        {/* Quick add chips */}
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-400">Hızlı Ekle:</span>
          {COMMON_SYSTEM_NAMES.slice(0, 5).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => addSystem(preset)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700"
            >
              + {preset}
            </button>
          ))}
        </div>

        {(data.systems ?? []).length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-8 text-center text-xs text-slate-500">
            Henüz sistem satırı eklenmedi. Yukarıdaki &ldquo;Yeni Sistem Ekle&rdquo; veya hızlı
            ekleme butonlarıyla taranan kontrol ünitelerini ekleyin.
          </div>
        ) : (
          <div className="space-y-4">
            {(data.systems ?? []).map((sys, idx) => {
              const faultCount = sys.faultCodes?.length ?? 0;
              return (
                <div
                  key={sys.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50"
                >
                  {/* System Row Header */}
                  <div className="grid gap-3 border-b border-slate-200 bg-white p-3.5 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-5">
                      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        #{idx + 1} Sistem Adı
                      </label>
                      <input
                        type="text"
                        list="service-scan-system-names"
                        value={sys.systemName}
                        onChange={(e) => updateSystem(sys.id, { systemName: e.target.value })}
                        placeholder="Örn: Gösterge paneli IC907"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-orange-500 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Model Yılı Aralığı
                      </label>
                      <input
                        type="text"
                        value={sys.modelYearRange}
                        onChange={(e) => updateSystem(sys.id, { modelYearRange: e.target.value })}
                        placeholder="Örn: 2018–2023"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-orange-500 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Durum
                      </label>
                      <div
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-extrabold ${
                          faultCount === 0
                            ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                            : 'border-red-300 bg-red-100 text-red-800'
                        }`}
                      >
                        {faultCount === 0 ? 'Tamam' : `Hata sayısı: ${faultCount}`}
                      </div>
                    </div>

                    <div className="flex items-end justify-end gap-1.5 sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => duplicateSystem(sys)}
                        title="Satırı Kopyala"
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-100"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSystem(sys.id)}
                        title="Satırı Sil"
                        className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Fault Codes Table for this system */}
                  <div className="p-3.5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-600">
                        Hata Kodları ({faultCount})
                      </span>
                      <button
                        type="button"
                        onClick={() => addFaultCode(sys.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:border-orange-500 hover:text-orange-700"
                      >
                        <Plus className="h-3 w-3" />
                        Hata Kodu Ekle
                      </button>
                    </div>

                    {faultCount > 0 && (
                      <div className="space-y-2">
                        {sys.faultCodes.map((fc) => {
                          const isKmFlagged = isOdometerRelatedFault(fc.code, fc.description);
                          return (
                            <div
                              key={fc.id}
                              className={`grid gap-2 rounded-lg border p-2 sm:grid-cols-12 sm:items-center ${
                                isKmFlagged
                                  ? 'border-red-300 bg-red-50/70'
                                  : 'border-slate-200 bg-white'
                              }`}
                            >
                              <div className="sm:col-span-2">
                                <input
                                  type="text"
                                  list="service-scan-dtc-codes"
                                  value={fc.code}
                                  onChange={(e) =>
                                    updateFaultCode(sys.id, fc.id, {
                                      code: e.target.value.toUpperCase(),
                                    })
                                  }
                                  onBlur={() => commitFaultToLibrary(fc)}
                                  placeholder="Kod (B2282)"
                                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-mono text-xs font-bold uppercase text-slate-900 focus:border-orange-500 focus:outline-none"
                                />
                              </div>

                              <div className="sm:col-span-6">
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={fc.description}
                                    onChange={(e) =>
                                      updateFaultCode(sys.id, fc.id, {
                                        description: e.target.value,
                                      })
                                    }
                                    onBlur={() => commitFaultToLibrary(fc)}
                                    placeholder="Hata tanımı..."
                                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                                  />
                                  {isKmFlagged && (
                                    <span className="shrink-0 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                                      EK-5 KM
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="sm:col-span-3">
                                <input
                                  type="text"
                                  value={fc.condition}
                                  onChange={(e) =>
                                    updateFaultCode(sys.id, fc.id, { condition: e.target.value })
                                  }
                                  placeholder="Koşul (Aktif / Hafızada)"
                                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 focus:border-orange-500 focus:outline-none"
                                />
                              </div>

                              <div className="flex justify-end sm:col-span-1">
                                <button
                                  type="button"
                                  onClick={() => deleteFaultCode(sys.id, fc.id)}
                                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                  title="Kodu Sil"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4 & 5. ODOMETRE BİLGİLERİ & MEKANİKÇİ İMZA */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Odometre */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-3 border-b border-slate-100 pb-2.5 text-sm font-extrabold text-slate-900">
            4. Odometre Bilgileri
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Mevcut Odometre Okuması (km)
              </label>
              <input
                type="number"
                value={data.currentOdometerKm ?? ''}
                onChange={(e) =>
                  updateScan({ currentOdometerKm: parseOptionalInt(e.target.value) })
                }
                placeholder="Örn: 187527"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Seyahat Mesafesi (km)
              </label>
              <input
                type="number"
                value={data.tripDistanceKm ?? ''}
                onChange={(e) =>
                  updateScan({ tripDistanceKm: parseOptionalInt(e.target.value) })
                }
                placeholder="Örn: 420"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Mekanikçi & İmza */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-3 border-b border-slate-100 pb-2.5 text-sm font-extrabold text-slate-900">
            5. Mekanikçi Adı &amp; İmza Alanı
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Mekanikçi Adı
              </label>
              <input
                type="text"
                value={data.mechanicName ?? ''}
                onChange={(e) => updateScan({ mechanicName: e.target.value })}
                placeholder="Ad Soyad"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                İmza / Kaşe Notu
              </label>
              <input
                type="text"
                value={data.signatureText ?? ''}
                onChange={(e) => updateScan({ signatureText: e.target.value })}
                placeholder="Örn: Onaylandı / İmza"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm italic text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
