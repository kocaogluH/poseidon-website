import React, { useState } from 'react';
import type { CompanyProfile, PackageType, TestReportSettings } from '../types/ekspertiz';
import { DEFAULT_COMPANY_PROFILE } from '../data/mockReports';
import { DEFAULT_TEST_REPORT_SETTINGS, PACKAGE_TYPES } from '../utils/testReportsEngine';
import { Building2, ImagePlus, RotateCcw, Settings2, Trash2, X } from 'lucide-react';

interface TestSettingsModalProps {
  open: boolean;
  initialTab?: 'company' | 'tests';
  settings: TestReportSettings;
  companyProfile: CompanyProfile;
  onChange: (next: TestReportSettings) => void;
  onChangeCompany: (next: CompanyProfile) => void;
  onClose: () => void;
}

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim().replace(',', '.');
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

function readLogoAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 320;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/png'));
          return;
        }
        resolve(String(reader.result));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const TestSettingsModal: React.FC<TestSettingsModalProps> = ({
  open,
  initialTab = 'company',
  settings,
  companyProfile,
  onChange,
  onChangeCompany,
  onClose,
}) => {
  const [tab, setTab] = useState<'company' | 'tests'>(initialTab);

  if (!open) return null;

  const handleLogoUpload = async (file?: File) => {
    if (!file) return;
    const dataUrl = await readLogoAsDataUrl(file);
    onChangeCompany({ ...companyProfile, logoDataUrl: dataUrl });
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600">
              {tab === 'company' ? (
                <Building2 className="h-4.5 w-4.5 text-white" />
              ) : (
                <Settings2 className="h-4.5 w-4.5 text-white" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-extrabold">
                White-Label Kurumsal Kimlik &amp; Test Ayarları
              </h2>
              <p className="text-[11px] text-slate-300">
                Kendi firma adınızı, logonuzu ve A4 rapor parametrelerini canlı özelleştirin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="flex gap-2 border-b border-slate-200 bg-slate-50 px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('company')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              tab === 'company'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            Firma &amp; Logo (White-Label)
          </button>
          <button
            type="button"
            onClick={() => setTab('tests')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              tab === 'tests'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Settings2 className="h-3.5 w-3.5" />
            Test Eşikleri &amp; Paketler
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'company' ? (
            <div className="space-y-5">
              {/* Logo + Theme */}
              <div className="grid gap-4 sm:grid-cols-12 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="sm:col-span-5 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3 text-center">
                  <img
                    src={companyProfile.logoDataUrl || './poseidon-seal.png'}
                    alt="İşletme Logosu"
                    className="h-16 w-16 object-contain"
                  />
                  <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-sky-700">
                      <ImagePlus className="h-3.5 w-3.5" />
                      Logo Yükle
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                      />
                    </label>
                    {companyProfile.logoDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeCompany({ ...companyProfile, logoDataUrl: undefined })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1.5 text-[11px] font-bold text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-3 w-3" />
                        Kaldır
                      </button>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      A4 Rapor Kurumsal Renk Teması
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeCompany({ ...companyProfile, reportAccentTheme: 'poseidon' })
                        }
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          companyProfile.reportAccentTheme !== 'orange'
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        <span className="h-3.5 w-3.5 rounded-full bg-sky-600" />
                        Poseidon Lacivert
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeCompany({ ...companyProfile, reportAccentTheme: 'orange' })
                        }
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          companyProfile.reportAccentTheme === 'orange'
                            ? 'border-orange-600 bg-orange-50 text-orange-900'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        <span className="h-3.5 w-3.5 rounded-full bg-orange-600" />
                        Klasik Turuncu
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Burada girdiğiniz firma adı, şube, telefon, Instagram ve logo tüm rapor
                    sayfalarının antetine, sol dikey şeride ve A4 PDF çıktısına otomatik yansır.
                  </p>
                </div>
              </div>

              {/* Company Fields */}
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Firma / İşletme Adı
                  </label>
                  <input
                    type="text"
                    value={companyProfile.companyName}
                    onChange={(e) =>
                      onChangeCompany({
                        ...companyProfile,
                        companyName: e.target.value,
                        shortName: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Şube / Şehir
                  </label>
                  <input
                    type="text"
                    value={companyProfile.branchLocation}
                    onChange={(e) =>
                      onChangeCompany({ ...companyProfile, branchLocation: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Telefon (Gsm)
                  </label>
                  <input
                    type="text"
                    value={companyProfile.phone}
                    onChange={(e) =>
                      onChangeCompany({ ...companyProfile, phone: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Instagram / Sosyal Medya
                  </label>
                  <input
                    type="text"
                    value={companyProfile.instagram}
                    onChange={(e) =>
                      onChangeCompany({ ...companyProfile, instagram: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Slogan
                  </label>
                  <input
                    type="text"
                    value={companyProfile.slogan}
                    onChange={(e) =>
                      onChangeCompany({ ...companyProfile, slogan: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Yetki / Belge Rozeti
                  </label>
                  <input
                    type="text"
                    value={companyProfile.tseLabel}
                    onChange={(e) =>
                      onChangeCompany({ ...companyProfile, tseLabel: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    İşletme Adresi
                  </label>
                  <input
                    type="text"
                    value={companyProfile.address}
                    onChange={(e) =>
                      onChangeCompany({ ...companyProfile, address: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* A) Dingil Ayarları */}
              <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  A) Dingil Değeri Ayarları
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Birim (Varsayılan: mm)
                    </label>
                    <input
                      type="text"
                      value={settings.axleUnit}
                      onChange={(e) => onChange({ ...settings, axleUnit: e.target.value || 'mm' })}
                      placeholder="mm"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Uygun Üst Sınır (0–X)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settings.axleThresholds.okMax}
                      onChange={(e) =>
                        onChange({
                          ...settings,
                          axleThresholds: {
                            ...settings.axleThresholds,
                            okMax: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Normal Üst Sınır (X–Y)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settings.axleThresholds.normalMax}
                      onChange={(e) =>
                        onChange({
                          ...settings,
                          axleThresholds: {
                            ...settings.axleThresholds,
                            normalMax: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* B) Fren Ayarları */}
              <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  B) Fren Testi Eşikleri
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Fren Farkı % Üst Sınır
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settings.brakeDiffMax}
                      onChange={(e) =>
                        onChange({ ...settings, brakeDiffMax: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                    <span className="mt-1 block text-[10px] text-slate-500">
                      0–{settings.brakeDiffMax}% Uygun, üstü Kontrol
                    </span>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Verimlilik % Alt Eşik (Opsiyonel)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settings.brakeEfficiencyMin ?? ''}
                      onChange={(e) =>
                        onChange({
                          ...settings,
                          brakeEfficiencyMin: parseOptionalNumber(e.target.value),
                        })
                      }
                      placeholder="Boş = Elle seçilir"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Eğrilik % Üst Eşik (Opsiyonel)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settings.brakeOvalityMax ?? ''}
                      onChange={(e) =>
                        onChange({
                          ...settings,
                          brakeOvalityMax: parseOptionalNumber(e.target.value),
                        })
                      }
                      placeholder="Boş = Elle seçilir"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* C) Süspansiyon Ayarları */}
              <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  C) Süspansiyon Tutunma % Eşikleri
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      İyi Alt Sınır (≥ X)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settings.suspensionThresholds.goodMin}
                      onChange={(e) =>
                        onChange({
                          ...settings,
                          suspensionThresholds: {
                            ...settings.suspensionThresholds,
                            goodMin: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Orta Alt Sınır (≥ Y, altı Zayıf)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settings.suspensionThresholds.fairMin}
                      onChange={(e) =>
                        onChange({
                          ...settings,
                          suspensionThresholds: {
                            ...settings.suspensionThresholds,
                            fairMin: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* D) Sorgu Belgeleri & KM Analiz Ayarları */}
              <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  D) Sorgu Belgeleri &amp; KM Tutarlılık Eşikleri
                </h3>
                <div className="mt-3 space-y-3">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800">
                    <span>Hasar tutarlarını raporda göster (varsayılan kapalı)</span>
                    <input
                      type="checkbox"
                      checked={Boolean(settings.showDamageAmountsInReport)}
                      onChange={(e) =>
                        onChange({ ...settings, showDamageAmountsInReport: e.target.checked })
                      }
                      className="h-4 w-4 accent-sky-600"
                    />
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Odometre–Kapak Fark Eşiği (km)
                      </label>
                      <input
                        type="number"
                        value={settings.odometerDiffThresholdKm ?? 1000}
                        onChange={(e) =>
                          onChange({
                            ...settings,
                            odometerDiffThresholdKm: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Yıllık Ortalama KM Üst Sınırı (km/yıl)
                      </label>
                      <input
                        type="number"
                        value={settings.annualKmLimit ?? 60000}
                        onChange={(e) =>
                          onChange({
                            ...settings,
                            annualKmLimit: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* E) Paket Bağlantısı */}
              <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                  E) Paket Bağlantısı (Varsayılan Modül Durumu)
                </h3>
                <div className="mt-3 space-y-2">
                  {PACKAGE_TYPES.map((pkg: PackageType) => {
                    const testActive = settings.packageDefaults[pkg] ?? true;
                    const scanActive =
                      (settings.serviceScanPackageDefaults ??
                        DEFAULT_TEST_REPORT_SETTINGS.packageDefaults)[pkg] ?? true;
                    const queryActive =
                      (settings.queryDocsPackageDefaults ??
                        DEFAULT_TEST_REPORT_SETTINGS.queryDocsPackageDefaults)?.[pkg] ?? false;
                    return (
                      <div
                        key={pkg}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                      >
                        <span>{pkg}</span>
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="flex cursor-pointer items-center gap-1.5 text-[11px]">
                            <input
                              type="checkbox"
                              checked={testActive}
                              onChange={(e) =>
                                onChange({
                                  ...settings,
                                  packageDefaults: {
                                    ...settings.packageDefaults,
                                    [pkg]: e.target.checked,
                                  },
                                })
                              }
                              className="h-4 w-4 accent-sky-600"
                            />
                            Test Raporları
                          </label>
                          <label className="flex cursor-pointer items-center gap-1.5 text-[11px]">
                            <input
                              type="checkbox"
                              checked={scanActive}
                              onChange={(e) =>
                                onChange({
                                  ...settings,
                                  serviceScanPackageDefaults: {
                                    ...(settings.serviceScanPackageDefaults ??
                                      DEFAULT_TEST_REPORT_SETTINGS.packageDefaults),
                                    [pkg]: e.target.checked,
                                  },
                                })
                              }
                              className="h-4 w-4 accent-slate-900"
                            />
                            Servis Scan
                          </label>
                          <label className="flex cursor-pointer items-center gap-1.5 text-[11px]">
                            <input
                              type="checkbox"
                              checked={queryActive}
                              onChange={(e) =>
                                onChange({
                                  ...settings,
                                  queryDocsPackageDefaults: {
                                    ...(settings.queryDocsPackageDefaults ??
                                      DEFAULT_TEST_REPORT_SETTINGS.queryDocsPackageDefaults!),
                                    [pkg]: e.target.checked,
                                  },
                                })
                              }
                              className="h-4 w-4 accent-emerald-600"
                            />
                            Sorgu Belgeleri
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          {tab === 'company' ? (
            <button
              type="button"
              onClick={() => onChangeCompany(DEFAULT_COMPANY_PROFILE)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Varsayılan Poseidon Kimliği
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_TEST_REPORT_SETTINGS)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Eşikleri Sıfırla
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
          >
            Kaydet ve Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
