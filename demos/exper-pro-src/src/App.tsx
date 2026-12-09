import React, { useEffect, useState } from 'react';
import {
  calculateScore,
  createDefaultAirbagItems,
  createDefaultBodyParts,
  createDefaultChassisItems,
  createDefaultChecklist,
  DEFAULT_COMPANY_PROFILE,
  getNextSerialNo,
  INITIAL_REPORTS,
  mergeAirbagItems,
  mergeChassisItems,
  switchBodyPartsTemplate,
  VEHICLE_BODY_TYPES,
} from './data/mockReports';
import type {
  AirbagItem,
  BodyPart,
  ChassisStatus,
  ChecklistCategory,
  ChecklistItem,
  CompanyProfile,
  DtcSuggestion,
  ExpertiseReport,
  PhotoItem,
  QueryDocumentsData,
  ServiceScanData,
  TestReportSettings,
  TestReportsData,
  VehicleBodyType,
  VehicleInfo,
} from './types/ekspertiz';
import { AirbagPanel } from './components/AirbagPanel';
import { CarBodyDiagram } from './components/CarBodyDiagram';
import { ChecklistPanel } from './components/ChecklistPanel';
import { PhotoGallery } from './components/PhotoGallery';
import { QueryDocumentsPanel } from './components/QueryDocumentsPanel';
import { ReportPreview } from './components/ReportPreview';
import { ServiceScanPanel } from './components/ServiceScanPanel';
import { TestReportsPanel } from './components/TestReportsPanel';
import { TestSettingsModal } from './components/TestSettingsModal';
import {
  DEFAULT_TEST_REPORT_SETTINGS,
  PACKAGE_TYPES,
} from './utils/testReportsEngine';
import { DEFAULT_DTC_SUGGESTIONS } from './utils/serviceScanEngine';
import { getDefaultModuleSelectionForPackage } from './utils/reportModules';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  FileSearch,
  FileText,
  LayoutDashboard,
  Menu,
  Plus,
  RotateCcw,
  Search,
  Settings2,
  Shield,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';

type ActiveTab =
  | 'vehicle'
  | 'body'
  | 'airbag'
  | 'checklist'
  | 'tests'
  | 'scan'
  | 'query'
  | 'photos'
  | 'report';

const STORAGE_KEY = 'poseidon_exper_reports_v2';
const COMPANY_PROFILE_STORAGE_KEY = 'poseidon_exper_company_v2';
const TEST_SETTINGS_STORAGE_KEY = 'otoeksper_test_settings_v1';
const DTC_LIBRARY_STORAGE_KEY = 'otoeksper_dtc_library_v1';

export function App() {
  const [reports, setReports] = useState<ExpertiseReport[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_REPORTS;
  });

  const [view, setView] = useState<'dashboard' | 'editor'>('dashboard');
  const [activeReportId, setActiveReportId] = useState<string>(reports[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<ActiveTab>('vehicle');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [settingsModalTab, setSettingsModalTab] = useState<'company' | 'tests'>('company');
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(() => {
    try {
      const saved = localStorage.getItem(COMPANY_PROFILE_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_COMPANY_PROFILE, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_COMPANY_PROFILE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(COMPANY_PROFILE_STORAGE_KEY, JSON.stringify(companyProfile));
    } catch {
      // ignore quota errors
    }
  }, [companyProfile]);
  const [testSettings, setTestSettings] = useState<TestReportSettings>(() => {
    try {
      const saved = localStorage.getItem(TEST_SETTINGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_TEST_REPORT_SETTINGS,
          ...parsed,
          axleThresholds: {
            ...DEFAULT_TEST_REPORT_SETTINGS.axleThresholds,
            ...parsed?.axleThresholds,
          },
          suspensionThresholds: {
            ...DEFAULT_TEST_REPORT_SETTINGS.suspensionThresholds,
            ...parsed?.suspensionThresholds,
          },
          packageDefaults: {
            ...DEFAULT_TEST_REPORT_SETTINGS.packageDefaults,
            ...parsed?.packageDefaults,
          },
          serviceScanPackageDefaults: {
            ...DEFAULT_TEST_REPORT_SETTINGS.serviceScanPackageDefaults,
            ...parsed?.serviceScanPackageDefaults,
          },
          queryDocsPackageDefaults: {
            ...DEFAULT_TEST_REPORT_SETTINGS.queryDocsPackageDefaults,
            ...parsed?.queryDocsPackageDefaults,
          },
        };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_TEST_REPORT_SETTINGS;
  });

  const [dtcSuggestions, setDtcSuggestions] = useState<DtcSuggestion[]>(() => {
    try {
      const saved = localStorage.getItem(DTC_LIBRARY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_DTC_SUGGESTIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(DTC_LIBRARY_STORAGE_KEY, JSON.stringify(dtcSuggestions));
    } catch {
      // ignore quota errors
    }
  }, [dtcSuggestions]);

  const handleSaveDtcSuggestion = (item: DtcSuggestion) => {
    const normCode = item.code.trim().toUpperCase();
    const desc = item.description.trim();
    if (!normCode || !desc) return;
    setDtcSuggestions((prev) => {
      const idx = prev.findIndex((d) => d.code.toUpperCase() === normCode);
      if (idx >= 0) {
        const existing = prev[idx];
        if (existing.description === desc && existing.defaultCondition === item.defaultCondition) {
          return prev;
        }
        const next = [...prev];
        next[idx] = { ...existing, code: normCode, description: desc, defaultCondition: item.defaultCondition };
        return next;
      }
      return [{ code: normCode, description: desc, defaultCondition: item.defaultCondition }, ...prev];
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(TEST_SETTINGS_STORAGE_KEY, JSON.stringify(testSettings));
    } catch {
      // ignore quota errors
    }
  }, [testSettings]);

  useEffect(() => {
    const flushSave = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
      } catch {
        // ignore quota errors
      }
    };
    const timerId = window.setTimeout(flushSave, 1500);
    window.addEventListener('beforeunload', flushSave);
    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('beforeunload', flushSave);
    };
  }, [reports]);

  const activeReport = reports.find((r) => r.id === activeReportId) ?? reports[0];

  const updateActiveReport = (updater: (prev: ExpertiseReport) => ExpertiseReport) => {
    if (!activeReport) return;
    setReports((prev) => prev.map((r) => (r.id === activeReport.id ? updater(r) : r)));
  };

  const handleCreateNewReport = () => {
    const num = Math.floor(1043 + Math.random() * 8900);
    const nextSerial = getNextSerialNo(reports);
    const today = new Date().toISOString().slice(0, 10);
    const newReport: ExpertiseReport = {
      id: `exp-${Date.now()}`,
      status: 'Taslak',
      vehicle: {
        reportNo: `EXP-2026-${num}`,
        serialNo: nextSerial,
        date: today,
        packageType: 'Full Ekspertiz',
        bodyType: 'Sedan Otomobil',
        plate: '31 PSN 01',
        brand: '',
        model: '',
        year: 2022,
        km: 0,
        fuel: 'Benzin',
        transmission: 'Otomatik',
        engineDisplacement: '',
        color: '',
        vin: '',
        enginePowerHp: 130,
        dynoMeasuredHp: 125,
        dynoTorqueNm: 220,
        brakeDeviationPercent: 3,
        customerName: '',
        customerPhone: '',
        buyerName: '',
        expertName: `${companyProfile.shortName || 'Poseidon'} Eksper Uzmanı`,
      },
      bodyParts: createDefaultBodyParts({}, 'Sedan Otomobil'),
      chassisItems: createDefaultChassisItems(),
      airbagItems: createDefaultAirbagItems(),
      checklist: createDefaultChecklist('unchecked'),
      photos: [],
      overallSummary: '',
      motorRating: 5,
      motorNotes: '',
      recommendation: 'Alınabilir',
    };

    setReports((prev) => [newReport, ...prev]);
    setActiveReportId(newReport.id);
    setActiveTab('vehicle');
    setView('editor');
    setMobileMenuOpen(false);
  };

  const handleDeleteReport = (id: string) => {
    setReports((prev) => {
      const filtered = prev.filter((r) => r.id !== id);
      if (activeReportId === id && filtered.length > 0) {
        setActiveReportId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleResetDemoData = () => {
    setReports(INITIAL_REPORTS);
    setActiveReportId(INITIAL_REPORTS[0].id);
    setView('dashboard');
    setMobileMenuOpen(false);
  };

  const openReport = (id: string, tab: ActiveTab = 'vehicle') => {
    setActiveReportId(id);
    setActiveTab(tab);
    setView('editor');
    setMobileMenuOpen(false);
  };

  // Dashboard metrics
  const totalCount = reports.length;
  const completedCount = reports.filter((r) => r.status === 'Tamamlandı').length;
  const draftCount = reports.filter((r) => r.status === 'Taslak').length;
  const avgScore =
    totalCount > 0
      ? Math.round(reports.reduce((sum, r) => sum + calculateScore(r), 0) / totalCount)
      : 0;

  const filteredReports = reports.filter((r) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      r.vehicle.plate.toLowerCase().includes(q) ||
      r.vehicle.brand.toLowerCase().includes(q) ||
      r.vehicle.model.toLowerCase().includes(q) ||
      r.vehicle.customerName.toLowerCase().includes(q) ||
      r.vehicle.reportNo.toLowerCase().includes(q)
    );
  });

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'vehicle', label: '1. Araç & Müşteri', icon: <Car className="h-4 w-4" /> },
    { id: 'body', label: '2. Kaporta & Şase', icon: <ShieldCheck className="h-4 w-4" /> },
    { id: 'airbag', label: '3. Airbag & Güvenlik', icon: <Shield className="h-4 w-4" /> },
    { id: 'checklist', label: '4. Teknik Kontrol', icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: 'tests', label: '5. Test Raporları', icon: <Activity className="h-4 w-4" /> },
    { id: 'scan', label: '6. Servis Scan', icon: <Cpu className="h-4 w-4" /> },
    { id: 'query', label: '7. Sorgu Belgeleri', icon: <FileSearch className="h-4 w-4" /> },
    { id: 'photos', label: '8. Fotoğraflar', icon: <Camera className="h-4 w-4" /> },
    { id: 'report', label: '9. Rapor & PDF', icon: <FileText className="h-4 w-4" /> },
  ];

  const currentTabIndex = tabs.findIndex((t) => t.id === activeTab);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar (Desktop) */}
      <aside className="no-print hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-slate-900 text-slate-200 lg:flex">
        <div>
          <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-5">
            <img
              src={companyProfile.logoDataUrl || './poseidon-seal.png'}
              alt="Logo"
              className="h-10 w-10 shrink-0 rounded-xl bg-white object-contain p-1 shadow-md"
            />
            <div className="min-w-0">
              <div className="truncate text-xs font-extrabold tracking-tight text-white uppercase">
                {companyProfile.companyName}
              </div>
              <div className="truncate text-[10px] text-sky-300">
                {companyProfile.branchLocation}
              </div>
            </div>
          </div>

          <nav className="space-y-1.5 p-4">
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                view === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Gösterge Paneli
            </button>

            <button
              type="button"
              onClick={handleCreateNewReport}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-emerald-400 transition hover:bg-slate-800 hover:text-emerald-300"
            >
              <Plus className="h-4 w-4" />
              Yeni Ekspertiz Başlat
            </button>

            {activeReport && (
              <div className="pt-4">
                <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Aktif Dosya
                </div>
                <button
                  type="button"
                  onClick={() => setView('editor')}
                  className={`flex w-full flex-col rounded-xl border px-3.5 py-2.5 text-left transition ${
                    view === 'editor'
                      ? 'border-blue-500/50 bg-slate-800 text-white'
                      : 'border-slate-800 bg-slate-800/40 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className="text-xs font-bold text-blue-400">
                    {activeReport.vehicle.plate || 'Plakasız'}
                  </span>
                  <span className="truncate text-xs font-medium text-slate-200">
                    {activeReport.vehicle.brand || 'Yeni'} {activeReport.vehicle.model || 'Araç'}
                  </span>
                  <span className="mt-1 text-[10px] text-slate-400">
                    {activeReport.vehicle.reportNo}
                  </span>
                </button>
              </div>
            )}
          </nav>
        </div>

        <div className="space-y-2 border-t border-slate-800 p-4">
          <button
            type="button"
            onClick={() => {
              setSettingsModalTab('company');
              setSettingsModalOpen(true);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/40 bg-sky-950/60 px-3 py-2 text-xs font-bold text-sky-200 transition hover:bg-sky-900 hover:text-white"
          >
            <Building2 className="h-3.5 w-3.5 text-sky-400" />
            Firma &amp; Logo (White-Label)
          </button>
          <button
            type="button"
            onClick={() => {
              setSettingsModalTab('tests');
              setSettingsModalOpen(true);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white"
          >
            <Settings2 className="h-3.5 w-3.5 text-sky-400" />
            Test &amp; Eşik Ayarları
          </button>
          <button
            type="button"
            onClick={handleResetDemoData}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Demo Verilerini Sıfırla
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={companyProfile.logoDataUrl || './poseidon-seal.png'}
              alt="Logo"
              className="h-8 w-8 shrink-0 rounded-lg border border-slate-200 object-contain p-0.5"
            />
            <span className="truncate text-sm font-extrabold text-slate-900">
              {companyProfile.companyName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCreateNewReport}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Yeni
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-700"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="no-print border-b border-slate-200 bg-slate-900 p-4 text-white lg:hidden">
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setView('dashboard');
                  setMobileMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-slate-800"
              >
                <LayoutDashboard className="h-4 w-4" /> Gösterge Paneli
              </button>
              {activeReport && (
                <button
                  type="button"
                  onClick={() => {
                    setView('editor');
                    setMobileMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-slate-800"
                >
                  <Car className="h-4 w-4" /> Aktif Dosya ({activeReport.vehicle.plate})
                </button>
              )}
              <button
                type="button"
                onClick={handleResetDemoData}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-400 hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Demo Verilerini Sıfırla
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="relative flex-1 p-4 sm:p-6 lg:p-8">
          {/* Saydam Poseidon Filigran Logosu */}
          <div className="no-print pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden lg:left-64">
            <img
              src="./poseidon-seal.png"
              alt=""
              className="h-[340px] w-[340px] object-contain opacity-[0.055] select-none"
            />
          </div>
          <div className="relative z-10">
          <div className="no-print mx-auto mb-5 flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-gradient-to-r from-slate-900 via-slate-800 to-sky-950 px-4 py-2.5 text-white shadow-sm">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="rounded-md bg-sky-500/20 px-2 py-0.5 font-extrabold text-sky-300 ring-1 ring-sky-400/30">
                WEB DEMO v2.5.3
              </span>
              <span className="text-slate-200">
                <strong>Poseidon Exper Pro</strong> — 5 kasa şablonu, 18 noktalı şase, 12 noktalı
                Airbag SRS ve White-Label A4 PDF çıktısını canlı deneyin.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSettingsModalTab('company');
                  setSettingsModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-sky-500"
              >
                <Building2 className="h-3.5 w-3.5" />
                Firma &amp; Logo Özelleştir
              </button>
            </div>
          </div>
          {view === 'dashboard' ? (
            <div className="mx-auto max-w-6xl space-y-6">
              {/* Dashboard Header */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                    Ekspertiz Gösterge Paneli
                  </h1>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Aktif araç ekspertiz dosyalarını yönetin, yeni rapor oluşturun ve PDF çıktısı alın.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCreateNewReport}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  Yeni Ekspertiz Başlat
                </button>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Toplam Dosya</div>
                  <div className="mt-1 text-2xl font-extrabold text-slate-900">{totalCount}</div>
                  <div className="mt-1 text-[11px] text-slate-400">Kayıtlı ekspertiz raporu</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Tamamlanan</div>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-600">{completedCount}</div>
                  <div className="mt-1 text-[11px] text-slate-400">Onaylı & PDF hazır</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Devam Eden (Taslak)</div>
                  <div className="mt-1 text-2xl font-extrabold text-amber-600">{draftCount}</div>
                  <div className="mt-1 text-[11px] text-slate-400">İnceleme aşamasında</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Ortalama Puan</div>
                  <div className="mt-1 text-2xl font-extrabold text-blue-600">{avgScore}/100</div>
                  <div className="mt-1 text-[11px] text-slate-400">Araç sağlık endeksi</div>
                </div>
              </div>

              {/* Search & Reports List */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
                  <h2 className="text-sm font-bold text-slate-900">Son Ekspertiz Dosyaları</h2>
                  <div className="relative w-full sm:w-72">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Plaka, marka, müşteri veya rapor no..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {filteredReports.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">
                      Aramanızla eşleşen ekspertiz dosyası bulunamadı.
                    </div>
                  ) : (
                    filteredReports.map((rep) => {
                      const score = calculateScore(rep);
                      return (
                        <div
                          key={rep.id}
                          className="flex flex-col justify-between gap-4 p-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="flex h-11 w-24 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 bg-white px-2 text-xs font-extrabold tracking-wide text-slate-900 shadow-xs">
                              {rep.vehicle.plate || 'PLAKASIZ'}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-slate-900">
                                  {rep.vehicle.brand || 'Belirtilmemiş'} {rep.vehicle.model}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    rep.status === 'Tamamlandı'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {rep.status}
                                </span>
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                                <span>{rep.vehicle.reportNo}</span>
                                <span>•</span>
                                <span>{rep.vehicle.date}</span>
                                <span>•</span>
                                <span>{rep.vehicle.km.toLocaleString('tr-TR')} km</span>
                                <span>•</span>
                                <span>Müşteri: {rep.vehicle.customerName || '—'}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <div className="text-right">
                              <div className="text-[10px] font-semibold uppercase text-slate-400">
                                Puan
                              </div>
                              <div
                                className={`text-sm font-extrabold ${
                                  score >= 85
                                    ? 'text-emerald-600'
                                    : score >= 65
                                    ? 'text-amber-600'
                                    : 'text-red-600'
                                }`}
                              >
                                {score}/100
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openReport(rep.id, 'body')}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                              >
                                Düzenle
                              </button>
                              <button
                                type="button"
                                onClick={() => openReport(rep.id, 'report')}
                                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                              >
                                <FileText className="h-3.5 w-3.5" />
                                Rapor / PDF
                              </button>
                              {reports.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReport(rep.id)}
                                  title="Dosyayı Sil"
                                  className="rounded-xl p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ) : activeReport ? (
            <div className="mx-auto max-w-6xl space-y-5">
              {/* Editor Top Bar (Hidden in Print) */}
              <div className="no-print flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setView('dashboard')}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50"
                    title="Panele Dön"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-extrabold text-white">
                        {activeReport.vehicle.plate || 'PLAKASIZ'}
                      </span>
                      <h1 className="text-base font-extrabold text-slate-900">
                        {activeReport.vehicle.brand || 'Yeni'} {activeReport.vehicle.model || 'Araç'}
                      </h1>
                    </div>
                    <p className="text-xs text-slate-500">
                      {activeReport.vehicle.reportNo} • {activeReport.vehicle.packageType}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-slate-50 px-3 py-1.5 text-xs">
                    <span className="text-slate-500">Canlı Puan: </span>
                    <span className="font-extrabold text-blue-600">
                      {calculateScore(activeReport)}/100
                    </span>
                  </div>
                  {activeTab !== 'report' && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('report')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Rapor & PDF Önizle
                    </button>
                  )}
                </div>
              </div>

              {/* Stepper Tabs (Hidden in Print) */}
              <div className="no-print flex gap-2 overflow-x-auto pb-1">
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              {activeTab === 'vehicle' && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="mb-4 text-base font-bold text-slate-900">
                    Araç & Müşteri Bilgileri
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Sıra No
                      </label>
                      <input
                        type="number"
                        value={activeReport.vehicle.serialNo ?? 6869}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, serialNo: Number(e.target.value) || 6869 },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Motor Hacmi
                      </label>
                      <input
                        type="text"
                        value={activeReport.vehicle.engineDisplacement ?? ''}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, engineDisplacement: e.target.value },
                          }))
                        }
                        placeholder="Örn: 1398 cc"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">Plaka</label>
                      <input
                        type="text"
                        value={activeReport.vehicle.plate}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, plate: e.target.value.toUpperCase() },
                          }))
                        }
                        placeholder="34 ABC 123"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold uppercase text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">Marka</label>
                      <input
                        type="text"
                        value={activeReport.vehicle.brand}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, brand: e.target.value },
                          }))
                        }
                        placeholder="Örn: Volkswagen"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Model / Donanım
                      </label>
                      <input
                        type="text"
                        value={activeReport.vehicle.model}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, model: e.target.value },
                          }))
                        }
                        placeholder="Örn: Passat 1.5 TSI Business"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Model Yılı
                      </label>
                      <input
                        type="number"
                        value={activeReport.vehicle.year || ''}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, year: Number(e.target.value) },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Kilometre (KM)
                      </label>
                      <input
                        type="number"
                        value={activeReport.vehicle.km || ''}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, km: Number(e.target.value) },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">Renk</label>
                      <input
                        type="text"
                        value={activeReport.vehicle.color}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, color: e.target.value },
                          }))
                        }
                        placeholder="Örn: Beyaz"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Yakıt Tipi
                      </label>
                      <select
                        value={activeReport.vehicle.fuel}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: {
                              ...prev.vehicle,
                              fuel: e.target.value as VehicleInfo['fuel'],
                            },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      >
                        <option value="Benzin">Benzin</option>
                        <option value="Dizel">Dizel</option>
                        <option value="Hibrit">Hibrit</option>
                        <option value="Elektrik">Elektrik</option>
                        <option value="LPG">LPG</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Şanzıman / Vites
                      </label>
                      <select
                        value={activeReport.vehicle.transmission}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: {
                              ...prev.vehicle,
                              transmission: e.target.value as VehicleInfo['transmission'],
                            },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      >
                        <option value="Otomatik">Otomatik</option>
                        <option value="Manuel">Manuel</option>
                        <option value="Yarı Otomatik">Yarı Otomatik</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Araç Kasa Tipi / CAD Şablonu
                      </label>
                      <select
                        value={activeReport.vehicle.bodyType ?? 'Sedan Otomobil'}
                        onChange={(e) => {
                          const nextBodyType = e.target.value as VehicleBodyType;
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: {
                              ...prev.vehicle,
                              bodyType: nextBodyType,
                            },
                            bodyParts: switchBodyPartsTemplate(prev.bodyParts, nextBodyType),
                          }));
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                      >
                        {VEHICLE_BODY_TYPES.map((bt) => (
                          <option key={bt} value={bt}>
                            {bt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Ekspertiz Paketi
                      </label>
                      <select
                        value={activeReport.vehicle.packageType}
                        onChange={(e) => {
                          const nextPkg = e.target.value as VehicleInfo['packageType'];
                          const defaults = getDefaultModuleSelectionForPackage(nextPkg, testSettings);
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: {
                              ...prev.vehicle,
                              packageType: nextPkg,
                            },
                            moduleSelection: defaults,
                            testReports: prev.testReports
                              ? { ...prev.testReports, enabled: defaults.testRaporlari }
                              : undefined,
                            serviceScan: prev.serviceScan
                              ? { ...prev.serviceScan, enabled: defaults.servisScan }
                              : undefined,
                            queryDocuments: prev.queryDocuments
                              ? { ...prev.queryDocuments, enabled: defaults.sorguBelgeleri }
                              : undefined,
                          }));
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      >
                        {PACKAGE_TYPES.map((pkg) => (
                          <option key={pkg} value={pkg}>
                            {pkg}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Şasi Numarası (VIN)
                      </label>
                      <input
                        type="text"
                        value={activeReport.vehicle.vin}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, vin: e.target.value.toUpperCase() },
                          }))
                        }
                        placeholder="17 Haneli Şasi No"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Satıcı / Müşteri Adı
                      </label>
                      <input
                        type="text"
                        value={activeReport.vehicle.customerName}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, customerName: e.target.value },
                          }))
                        }
                        placeholder="Ad Soyad"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Alıcı Adı
                      </label>
                      <input
                        type="text"
                        value={activeReport.vehicle.buyerName}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, buyerName: e.target.value },
                          }))
                        }
                        placeholder="Ad Soyad"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Sorumlu Eksper
                      </label>
                      <input
                        type="text"
                        value={activeReport.vehicle.expertName}
                        onChange={(e) =>
                          updateActiveReport((prev) => ({
                            ...prev,
                            vehicle: { ...prev.vehicle, expertName: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'body' && (
                <CarBodyDiagram
                  bodyParts={activeReport.bodyParts}
                  bodyType={activeReport.vehicle.bodyType ?? 'Sedan Otomobil'}
                  chassisItems={mergeChassisItems(activeReport.chassisItems)}
                  onChangeBodyType={(nextBodyType: VehicleBodyType) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      vehicle: { ...prev.vehicle, bodyType: nextBodyType },
                      bodyParts: switchBodyPartsTemplate(prev.bodyParts, nextBodyType),
                    }))
                  }
                  onUpdatePart={(partId: string, patch: Partial<BodyPart>) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      bodyParts: {
                        ...prev.bodyParts,
                        [partId]: { ...prev.bodyParts[partId], ...patch },
                      },
                    }))
                  }
                  onUpdateChassis={(itemId: string, status: ChassisStatus) =>
                    updateActiveReport((prev) => {
                      const base = mergeChassisItems(prev.chassisItems);
                      return {
                        ...prev,
                        chassisItems: base.map((c) => (c.id === itemId ? { ...c, status } : c)),
                      };
                    })
                  }
                  onResetAll={() =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      bodyParts: createDefaultBodyParts({}, prev.vehicle.bodyType ?? 'Sedan Otomobil'),
                      chassisItems: createDefaultChassisItems(),
                    }))
                  }
                />
              )}

              {activeTab === 'airbag' && (
                <AirbagPanel
                  items={mergeAirbagItems(activeReport.airbagItems)}
                  onUpdateItem={(id: string, patch: Partial<AirbagItem>) =>
                    updateActiveReport((prev) => {
                      const base = mergeAirbagItems(prev.airbagItems);
                      return {
                        ...prev,
                        airbagItems: base.map((ab) => (ab.id === id ? { ...ab, ...patch } : ab)),
                      };
                    })
                  }
                  onResetAll={() =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      airbagItems: createDefaultAirbagItems(),
                    }))
                  }
                />
              )}

              {activeTab === 'checklist' && (
                <ChecklistPanel
                  items={activeReport.checklist}
                  vehicle={activeReport.vehicle}
                  onUpdateItem={(id: string, patch: Partial<ChecklistItem>) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      checklist: prev.checklist.map((item) =>
                        item.id === id ? { ...item, ...patch } : item
                      ),
                    }))
                  }
                  onMarkCategoryOk={(category: ChecklistCategory) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      checklist: prev.checklist.map((item) =>
                        item.category === category ? { ...item, status: 'ok' } : item
                      ),
                    }))
                  }
                  onUpdateVehicle={(patch: Partial<VehicleInfo>) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      vehicle: { ...prev.vehicle, ...patch },
                    }))
                  }
                />
              )}

              {activeTab === 'tests' && (
                <TestReportsPanel
                  report={activeReport}
                  settings={testSettings}
                  onUpdateTestReports={(next: TestReportsData) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      testReports: next,
                    }))
                  }
                  onOpenSettings={() => setSettingsModalOpen(true)}
                />
              )}

              {activeTab === 'scan' && (
                <ServiceScanPanel
                  report={activeReport}
                  settings={testSettings}
                  dtcSuggestions={dtcSuggestions}
                  onSaveDtcSuggestion={handleSaveDtcSuggestion}
                  onUpdateServiceScan={(next: ServiceScanData) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      serviceScan: next,
                    }))
                  }
                  onOpenSettings={() => setSettingsModalOpen(true)}
                />
              )}

              {activeTab === 'query' && (
                <QueryDocumentsPanel
                  report={activeReport}
                  settings={testSettings}
                  onUpdateQueryDocuments={(next: QueryDocumentsData) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      queryDocuments: next,
                    }))
                  }
                  onOpenSettings={() => setSettingsModalOpen(true)}
                />
              )}

              {activeTab === 'photos' && (
                <PhotoGallery
                  photos={activeReport.photos}
                  onAddPhotos={(newPhotos: PhotoItem[]) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      photos: [...prev.photos, ...newPhotos],
                    }))
                  }
                  onUpdatePhoto={(id: string, patch: Partial<PhotoItem>) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      photos: prev.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
                    }))
                  }
                  onDeletePhoto={(id: string) =>
                    updateActiveReport((prev) => ({
                      ...prev,
                      photos: prev.photos.filter((p) => p.id !== id),
                    }))
                  }
                />
              )}

              {activeTab === 'report' && (
                <ReportPreview
                  report={activeReport}
                  testSettings={testSettings}
                  companyProfile={companyProfile}
                  onOpenCompanySettings={() => {
                    setSettingsModalTab('company');
                    setSettingsModalOpen(true);
                  }}
                  onUpdateReport={(patch: Partial<ExpertiseReport>) =>
                    updateActiveReport((prev) => ({ ...prev, ...patch }))
                  }
                />
              )}

              {/* Bottom Step Navigation (Hidden in Print) */}
              <div className="no-print flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={currentTabIndex === 0}
                  onClick={() => setActiveTab(tabs[currentTabIndex - 1].id)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Önceki Adım
                </button>

                {currentTabIndex < tabs.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab(tabs[currentTabIndex + 1].id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    Sonraki Adım
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveReport((prev) => ({ ...prev, status: 'Tamamlandı' }))
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Raporu Onayla & Tamamla
                  </button>
                )}
              </div>
            </div>
          ) : null}
          </div>
        </main>
      </div>
      {settingsModalOpen && (
        <TestSettingsModal
          key={settingsModalTab}
          open={settingsModalOpen}
          initialTab={settingsModalTab}
          settings={testSettings}
          companyProfile={companyProfile}
          onChange={setTestSettings}
          onChangeCompany={setCompanyProfile}
          onClose={() => setSettingsModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
