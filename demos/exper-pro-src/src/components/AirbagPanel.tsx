import React from 'react';
import {
  AIRBAG_STATUS_META,
  type AirbagItem,
  type AirbagStatus,
} from '../types/ekspertiz';
import { Camera, RotateCcw, ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';

interface AirbagPanelProps {
  items: AirbagItem[];
  onUpdateItem: (id: string, patch: Partial<AirbagItem>) => void;
  onResetAll: () => void;
}

const AIRBAG_STATUS_KEYS: AirbagStatus[] = [
  'orijinal',
  'islemli',
  'degismis',
  'direncli',
  'patlak',
  'ariza',
  'yok',
];

function compressImageToDataUrl(file: File, maxDim = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Dosya okunamadı'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const AirbagCabinSvg: React.FC<{
  items: AirbagItem[];
  onCycleItem?: (id: string) => void;
  readOnly?: boolean;
}> = ({ items, onCycleItem, readOnly = false }) => {
  const getMeta = (id: string) => {
    const item = items.find((i) => i.id === id);
    return AIRBAG_STATUS_META[item?.status ?? 'orijinal'];
  };

  const marker = (id: string, x: number, y: number, label: string) => {
    const item = items.find((i) => i.id === id);
    const status = item?.status ?? 'orijinal';
    const meta = AIRBAG_STATUS_META[status];
    const isOrig = status === 'orijinal';
    return (
      <g
        key={id}
        onClick={() => !readOnly && onCycleItem?.(id)}
        className={readOnly ? '' : 'cursor-pointer transition-opacity hover:opacity-80'}
      >
        <rect
          x={x - 38}
          y={y - 12}
          width="76"
          height="24"
          rx="6"
          fill={isOrig ? '#f8fafc' : meta.color}
          stroke={isOrig ? '#10b981' : '#ffffff'}
          strokeWidth="1.5"
        />
        <text
          x={x}
          y={y + 3}
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="800"
          fill={isOrig ? '#0f172a' : '#ffffff'}
        >
          {label} ({meta.short})
        </text>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 320 270" className="mx-auto w-full max-w-[340px] h-auto select-none">
      {/* Cabin shell */}
      <rect x="44" y="14" width="232" height="242" rx="34" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
      {/* Dashboard */}
      <path d="M 60,44 C 100,32 220,32 260,44 L 254,78 C 215,70 105,70 66,78 Z" fill="#cbd5e1" />
      {/* Steering wheel */}
      <circle cx="102" cy="86" r="16" fill="none" stroke="#475569" strokeWidth="3.5" />
      <circle cx="102" cy="86" r="5" fill="#475569" />
      {/* Front seats */}
      <rect x="74" y="112" width="56" height="60" rx="10" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.4" />
      <rect x="190" y="112" width="56" height="60" rx="10" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.4" />
      {/* Center console / SRS ECU */}
      <rect x="142" y="92" width="36" height="72" rx="6" fill="#cbd5e1" />
      {/* Rear bench */}
      <rect x="74" y="192" width="172" height="44" rx="10" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.4" />

      {/* 12 Interactive SRS Points */}
      {marker('airbag_torpido_gogus', 160, 44, 'Torpido')}
      {marker('airbag_surucu', 98, 72, 'Sürücü AB')}
      {marker('airbag_yolcu', 222, 72, 'Yolcu AB')}
      {marker('airbag_sol_diz', 98, 102, 'Sürücü Diz')}
      {marker('airbag_sag_diz', 222, 102, 'Yolcu Diz')}
      {marker('airbag_beyin_srs', 160, 128, 'SRS Beyin')}
      {marker('airbag_sol_yan', 98, 146, 'Sol Yan')}
      {marker('airbag_sag_yan', 222, 146, 'Sağ Yan')}
      {marker('airbag_sol_kemer', 102, 184, 'Sol Kemer')}
      {marker('airbag_sag_kemer', 218, 184, 'Sağ Kemer')}
      {marker('airbag_sol_perde', 84, 224, 'Sol Perde')}
      {marker('airbag_sag_perde', 236, 224, 'Sağ Perde')}

      <text x="160" y="264" textAnchor="middle" fontSize="8" fontWeight="700" fill={getMeta('airbag_beyin_srs').color}>
        12 Noktalı SRS &amp; Emniyet Kemeri Kabin Şeması
      </text>
    </svg>
  );
};

export const AirbagPanel: React.FC<AirbagPanelProps> = ({
  items,
  onUpdateItem,
  onResetAll,
}) => {
  const issueItems = items.filter((i) => i.status !== 'orijinal' && i.status !== 'yok');
  const absentCount = items.filter((i) => i.status === 'yok').length;

  const cycleItem = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    const idx = AIRBAG_STATUS_KEYS.indexOf(item.status);
    const next = AIRBAG_STATUS_KEYS[(idx + 1) % AIRBAG_STATUS_KEYS.length];
    onUpdateItem(id, { status: next });
  };

  const handlePhotoUpload = async (id: string, file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onUpdateItem(id, { photoDataUrl: dataUrl });
    } catch {
      // ignore read errors
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Summary Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 text-white shadow-sm sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {issueItems.length === 0 ? (
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-red-400" />
            )}
            <h2 className="text-sm font-extrabold">
              Airbag (Hava Yastığı), Torpido &amp; Emniyet Kemeri Kontrolleri (12 Nokta SRS)
            </h2>
          </div>
          <p className="text-xs text-slate-300">
            {issueItems.length === 0
              ? `Tüm aktif güvenlik noktaları orijinaldir${absentCount > 0 ? ` (${absentCount} nokta donanımsız)` : ''}.`
              : `${issueItems.length} güvenlik noktasında işlem/uyarı tespit edildi.`}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Tüm Airbagleri Orijinal Sıfırla
        </button>
      </div>

      {/* Legend + Cabin Diagram + 12-Point Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
            İnteraktif Kabin SRS Şeması
          </h3>
          <p className="mb-3 text-[11px] text-slate-500">
            Noktalara tıklayarak durumu değiştirebilirsiniz.
          </p>
          <AirbagCabinSvg items={items} onCycleItem={cycleItem} />
          <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
            {AIRBAG_STATUS_KEYS.map((key) => {
              const meta = AIRBAG_STATUS_META[key];
              return (
                <span
                  key={key}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-xs"
                    style={{ backgroundColor: meta.color }}
                  />
                  {meta.label}
                </span>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const meta = AIRBAG_STATUS_META[item.status] ?? AIRBAG_STATUS_META.orijinal;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900">{item.label}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => cycleItem(item.id)}
                    style={{ backgroundColor: meta.color }}
                    className="shrink-0 rounded-md px-2 py-0.5 text-[10px] font-black text-white transition hover:opacity-90"
                    title="Durumu değiştirmek için tıklayın"
                  >
                    {meta.short}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={item.status}
                    onChange={(e) =>
                      onUpdateItem(item.id, { status: e.target.value as AirbagStatus })
                    }
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    {AIRBAG_STATUS_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {AIRBAG_STATUS_META[key].label}
                      </option>
                    ))}
                  </select>

                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100">
                    <Camera className="h-3.5 w-3.5 text-blue-600" />
                    <span>{item.photoDataUrl ? 'Değiştir' : 'Resim'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(item.id, e.target.files?.[0])}
                    />
                  </label>
                </div>

                <input
                  type="text"
                  value={item.note ?? ''}
                  onChange={(e) => onUpdateItem(item.id, { note: e.target.value })}
                  placeholder="Opsiyonel kontrol notu..."
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
                />

                {item.photoDataUrl && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-2">
                    <div className="flex items-center gap-2">
                      <img
                        src={item.photoDataUrl}
                        alt={item.label}
                        className="h-10 w-14 rounded object-cover border border-slate-200"
                      />
                      <span className="text-[10.5px] font-bold text-emerald-800">
                        Raporda basılır
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateItem(item.id, { photoDataUrl: undefined })}
                      className="rounded-lg p-1 text-red-500 transition hover:bg-red-100"
                      title="Fotoğrafı Kaldır"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
