import React, { useState } from 'react';
import type {
  ChecklistCategory,
  ChecklistItem,
  ChecklistStatus,
  VehicleInfo,
} from '../types/ekspertiz';
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Gauge,
  Search,
  Wrench,
  XCircle,
} from 'lucide-react';

interface ChecklistPanelProps {
  items: ChecklistItem[];
  vehicle: VehicleInfo;
  onUpdateItem: (id: string, patch: Partial<ChecklistItem>) => void;
  onMarkCategoryOk: (category: ChecklistCategory) => void;
  onUpdateVehicle: (patch: Partial<VehicleInfo>) => void;
}

const CATEGORIES: ChecklistCategory[] = [
  'Motor & Mekanik',
  'Alt Takım & Süspansiyon',
  'Fren & Lastik',
  'Elektrik & Elektronik (OBD)',
  'İç Mekan & Donanım',
];

export const ChecklistPanel: React.FC<ChecklistPanelProps> = ({
  items,
  vehicle,
  onUpdateItem,
  onMarkCategoryOk,
  onUpdateVehicle,
}) => {
  const [filter, setFilter] = useState<'all' | ChecklistStatus>('all');
  const [query, setQuery] = useState('');

  const okCount = items.filter((i) => i.status === 'ok').length;
  const warningCount = items.filter((i) => i.status === 'warning').length;
  const faultCount = items.filter((i) => i.status === 'fault').length;
  const completedCount = items.filter((i) => i.status !== 'unchecked').length;
  const progressPercent = Math.round((completedCount / items.length) * 100);

  const dynoRatio =
    vehicle.enginePowerHp > 0
      ? Math.round((vehicle.dynoMeasuredHp / vehicle.enginePowerHp) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Dyno & Brake Performance Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Gauge className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Dyno Motor Performans & Fren Testi</h3>
            <p className="text-xs text-slate-500">Dinamometre ve fren test cihazı ölçüm değerleri</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Fabrika Gücü (HP)</label>
            <input
              type="number"
              value={vehicle.enginePowerHp || ''}
              onChange={(e) => onUpdateVehicle({ enginePowerHp: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Ölçülen Güç (HP)</label>
            <input
              type="number"
              value={vehicle.dynoMeasuredHp || ''}
              onChange={(e) => onUpdateVehicle({ dynoMeasuredHp: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Ölçülen Tork (Nm)</label>
            <input
              type="number"
              value={vehicle.dynoTorqueNm || ''}
              onChange={(e) => onUpdateVehicle({ dynoTorqueNm: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Fren Sapması (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={vehicle.brakeDeviationPercent ?? ''}
              onChange={(e) => onUpdateVehicle({ brakeDeviationPercent: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-500">Motor Sağlık Oranı:</span>
            <span
              className={`font-bold ${
                dynoRatio >= 88 ? 'text-emerald-600' : dynoRatio >= 75 ? 'text-amber-600' : 'text-red-600'
              }`}
            >
              %{dynoRatio}
            </span>
          </div>
          <div className="h-3 w-px bg-slate-200" />
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-500">Fren Dengesi:</span>
            <span
              className={`font-bold ${
                vehicle.brakeDeviationPercent <= 10 ? 'text-emerald-600' : 'text-red-600'
              }`}
            >
              {vehicle.brakeDeviationPercent <= 10 ? 'Limitler İçinde' : 'Sapma Yüksek'} (%{vehicle.brakeDeviationPercent})
            </span>
          </div>
        </div>
      </div>

      {/* Progress & Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Teknik Kontrol Listesi ({completedCount}/{items.length} Tamamlandı)
            </h3>
            <div className="mt-1.5 flex flex-wrap gap-3 text-xs font-medium">
              <span className="text-emerald-600">✓ Sorunsuz: {okCount}</span>
              <span className="text-amber-600">⚠ Dikkat / Bakım: {warningCount}</span>
              <span className="text-red-600">✕ Arızalı / Kusurlu: {faultCount}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Kontrol maddesi ara..."
                className="rounded-xl border border-slate-200 py-1.5 pl-8 pr-3 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as 'all' | ChecklistStatus)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">Tümü</option>
              <option value="ok">Sorunsuz</option>
              <option value="warning">Dikkat / Bakım</option>
              <option value="fault">Arızalı</option>
              <option value="unchecked">Kontrol Edilmedi</option>
            </select>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Category Accordions / Cards */}
      <div className="space-y-4">
        {CATEGORIES.map((category) => {
          const catItems = items.filter((item) => {
            if (item.category !== category) return false;
            if (filter !== 'all' && item.status !== filter) return false;
            if (query.trim() && !item.label.toLowerCase().includes(query.toLowerCase())) return false;
            return true;
          });

          if (catItems.length === 0) return null;

          return (
            <div key={category} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-slate-500" />
                  <h4 className="text-sm font-bold text-slate-900">{category}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => onMarkCategoryOk(category)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Tümünü Sorunsuz İşaretle
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {catItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-slate-800">{item.label}</div>
                      <input
                        type="text"
                        value={item.note ?? ''}
                        onChange={(e) => onUpdateItem(item.id, { note: e.target.value })}
                        placeholder="Açıklama / teknisyen notu ekle..."
                        className="mt-1.5 w-full rounded-lg border border-transparent bg-slate-50 px-2.5 py-1 text-xs text-slate-700 placeholder:text-slate-400 focus:border-slate-200 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateItem(item.id, { status: 'ok' })}
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                          item.status === 'ok'
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Sorunsuz
                      </button>

                      <button
                        type="button"
                        onClick={() => onUpdateItem(item.id, { status: 'warning' })}
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                          item.status === 'warning'
                            ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-amber-50 hover:text-amber-700'
                        }`}
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Dikkat
                      </button>

                      <button
                        type="button"
                        onClick={() => onUpdateItem(item.id, { status: 'fault' })}
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                          item.status === 'fault'
                            ? 'border-red-600 bg-red-600 text-white shadow-sm'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-red-50 hover:text-red-700'
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Arızalı
                      </button>

                      {item.status !== 'unchecked' && (
                        <button
                          type="button"
                          title="Temizle"
                          onClick={() => onUpdateItem(item.id, { status: 'unchecked' })}
                          className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        >
                          <CircleDashed className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
