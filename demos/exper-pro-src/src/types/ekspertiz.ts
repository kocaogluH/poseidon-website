export type VehicleBodyType =
  | 'Sedan Otomobil'
  | 'Hatchback Otomobil'
  | 'SUV / Crossover'
  | 'Minibüs / Panelvan'
  | 'Kamyonet / Pikap';

export type BodyPartStatus =
  | 'orijinal'
  | 'ezik'
  | 'lokal_boya'
  | 'boyali'
  | 'degisen'
  | 'sok_tak'
  | 'islem_gormus';

export interface BodyPart {
  id: string;
  name: string;
  status: BodyPartStatus;
  micron?: number;
  note?: string;
}

export type AirbagStatus =
  | 'orijinal'
  | 'islemli'
  | 'degismis'
  | 'direncli'
  | 'patlak'
  | 'ariza'
  | 'yok';

export interface AirbagItem {
  id: string;
  label: string;
  status: AirbagStatus;
  note?: string;
  photoDataUrl?: string;
}

export const AIRBAG_STATUS_META: Record<
  AirbagStatus,
  { label: string; short: string; color: string; bgClass: string; textClass: string; borderClass: string }
> = {
  orijinal: {
    label: 'Orijinal',
    short: 'ORJ',
    color: '#999b9e',
    bgClass: 'bg-gray-100',
    textClass: 'text-gray-700',
    borderClass: 'border-gray-300',
  },
  islemli: {
    label: 'İşlemli / Onarılmış',
    short: 'İŞLEMLİ',
    color: '#f97316',
    bgClass: 'bg-orange-100',
    textClass: 'text-orange-800',
    borderClass: 'border-orange-300',
  },
  degismis: {
    label: 'Kaplama / Değişmiş',
    short: 'KAPLAMA',
    color: '#2563eb',
    bgClass: 'bg-blue-100',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-300',
  },
  direncli: {
    label: 'Dirençli / İptal',
    short: 'DİRENÇLİ',
    color: '#9333ea',
    bgClass: 'bg-purple-100',
    textClass: 'text-purple-800',
    borderClass: 'border-purple-300',
  },
  patlak: {
    label: 'Patlak / Açılmış',
    short: 'PATLAK',
    color: '#ef4444',
    bgClass: 'bg-red-100',
    textClass: 'text-red-800',
    borderClass: 'border-red-300',
  },
  ariza: {
    label: 'Arıza Lambası',
    short: 'ARIZA',
    color: '#eab308',
    bgClass: 'bg-yellow-100',
    textClass: 'text-yellow-800',
    borderClass: 'border-yellow-400',
  },
  yok: {
    label: 'Yok / Donanımsız',
    short: 'YOK',
    color: '#64748b',
    bgClass: 'bg-slate-200',
    textClass: 'text-slate-700',
    borderClass: 'border-slate-300',
  },
};

export interface CompanyProfile {
  companyName: string;
  shortName: string;
  branchLocation: string;
  slogan: string;
  address: string;
  phone: string;
  instagram: string;
  tseLabel: string;
  tseFooter: string;
  noBranchNote: string;
  plasticNote: string;
  validityNote: string;
  logoDataUrl?: string;
  reportAccentTheme: 'poseidon' | 'orange';
}

export type ChassisStatus =
  | 'orijinal'
  | 'ezik'
  | 'uc_islemli'
  | 'boyali'
  | 'tamami_islemli'
  | 'degismis';

export const CHASSIS_STATUS_META: Record<
  ChassisStatus,
  { label: string; short: string; color: string; bgClass: string; textClass: string; borderClass: string }
> = {
  orijinal: {
    label: 'Orijinal',
    short: 'ORJ',
    color: '#999b9e',
    bgClass: 'bg-gray-100',
    textClass: 'text-gray-700',
    borderClass: 'border-gray-300',
  },
  ezik: {
    label: 'Ezik',
    short: 'EZİK',
    color: '#eab308',
    bgClass: 'bg-yellow-100',
    textClass: 'text-yellow-800',
    borderClass: 'border-yellow-400',
  },
  uc_islemli: {
    label: 'Uç İşlemli',
    short: 'UÇ İŞL.',
    color: '#f68b33',
    bgClass: 'bg-orange-100',
    textClass: 'text-orange-800',
    borderClass: 'border-orange-400',
  },
  boyali: {
    label: 'Boyalı',
    short: 'BOYALI',
    color: '#2f7ed1',
    bgClass: 'bg-blue-100',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-400',
  },
  tamami_islemli: {
    label: 'Tamamı İşlemli',
    short: 'TAM İŞL.',
    color: '#9333ea',
    bgClass: 'bg-purple-100',
    textClass: 'text-purple-800',
    borderClass: 'border-purple-400',
  },
  degismis: {
    label: 'Değişmiş',
    short: 'DEĞİŞEN',
    color: '#f1523e',
    bgClass: 'bg-red-100',
    textClass: 'text-red-800',
    borderClass: 'border-red-400',
  },
};

export interface ChassisItem {
  id: string;
  label: string;
  status: ChassisStatus;
}

export type ChecklistStatus = 'ok' | 'warning' | 'fault' | 'unchecked';

export type ChecklistCategory =
  | 'Motor & Mekanik'
  | 'Alt Takım & Süspansiyon'
  | 'Fren & Lastik'
  | 'Elektrik & Elektronik (OBD)'
  | 'İç Mekan & Donanım';

export interface ChecklistItem {
  id: string;
  category: ChecklistCategory;
  label: string;
  status: ChecklistStatus;
  note?: string;
}

export type PhotoCategory =
  | 'Dış görünüm'
  | 'Motor bölümü'
  | 'İç mekan'
  | 'Hasar/Ayrıntı'
  | 'Belge'
  | 'Dış Görünüm'
  | 'Hasar / Boya'
  | 'Motor'
  | 'İç Mekan'
  | 'Kilometre / Şasi';

export interface PhotoItem {
  id: string;
  title: string;
  description?: string;
  category: PhotoCategory;
  dataUrl: string;
  annotatedDataUrl?: string;
  useAnnotatedInReport?: boolean;
  rotation?: 0 | 90 | 180 | 270;
  includeAsDocumentPage?: boolean;
  timestamp: string;
}

export type PackageType =
  | 'Tam Ekspertiz'
  | 'Sadece Motor-Mekanik'
  | 'Sadece Kaporta'
  | 'Standart Paket'
  | 'Full Ekspertiz'
  | 'VIP Gold Paket';

export type AxleStatus = 'Uygun' | 'Normal' | 'Kontrol';
export type BrakeDiffStatus = 'Uygun' | 'Kontrol';
export type BrakeMetricStatus = 'Normal' | 'Kontrol';
export type SuspensionStatus = 'İyi' | 'Orta' | 'Zayıf';

export interface WheelValues<T = number | null> {
  fl?: T; // Ön Sol
  fr?: T; // Ön Sağ
  rl?: T; // Arka Sol
  rr?: T; // Arka Sağ
}

export interface AxleTestData {
  front?: number | null;
  rear?: number | null;
}

export interface BrakeTestData {
  frontLeftKn?: number | null;
  frontRightKn?: number | null;
  rearLeftKn?: number | null;
  rearRightKn?: number | null;
  efficiency?: WheelValues<number | null>;
  efficiencyStatus?: WheelValues<BrakeMetricStatus | undefined>;
  ovality?: WheelValues<number | null>;
  ovalityStatus?: WheelValues<BrakeMetricStatus | undefined>;
  handbrakeLeftKn?: number | null;
  handbrakeRightKn?: number | null;
}

export interface SuspensionTestData {
  frontLeftPct?: number | null;
  frontRightPct?: number | null;
  rearLeftPct?: number | null;
  rearRightPct?: number | null;
}

export interface TestChartsData {
  frontBrakeChart?: string;
  rearBrakeChart?: string;
  suspensionFrontLeftChart?: string;
  suspensionFrontRightChart?: string;
  suspensionRearLeftChart?: string;
  suspensionRearRightChart?: string;
}

export interface TestReportsData {
  enabled?: boolean;
  axle?: AxleTestData;
  brake?: BrakeTestData;
  suspension?: SuspensionTestData;
  charts?: TestChartsData;
}

export interface TestReportSettings {
  axleUnit: string;
  axleThresholds: {
    okMax: number;
    normalMax: number;
  };
  brakeDiffMax: number;
  brakeEfficiencyMin: number | null;
  brakeOvalityMax: number | null;
  suspensionThresholds: {
    goodMin: number;
    fairMin: number;
  };
  packageDefaults: Record<PackageType, boolean>;
  serviceScanPackageDefaults?: Record<PackageType, boolean>;
  queryDocsPackageDefaults?: Record<PackageType, boolean>;
  showDamageAmountsInReport?: boolean;
  odometerDiffThresholdKm?: number;
  annualKmLimit?: number;
}

export interface DamageRecord {
  id: string;
  date: string;
  reason: string;
  amount: number | null;
}

export interface DamageQueryData {
  brandModel?: string;
  vin?: string;
  queryDateTime?: string;
  records: DamageRecord[];
}

export interface KmQueryRecord {
  id: string;
  date: string;
  vehicleInfo: string;
  km: number | null;
  plate: string;
  modelYear: string;
}

export interface QueryDocumentsData {
  enabled?: boolean;
  showKmAnalysisInReport?: boolean;
  damageQuery: DamageQueryData;
  kmQueryRecords: KmQueryRecord[];
}

export type KmConsistencyLevel = 'Tutarlı' | 'İnceleme gerekli' | 'Tutarsızlık olasılığı';

export interface DtcSuggestion {
  code: string;
  description: string;
  defaultCondition?: string;
}

export interface ServiceScanFaultCode {
  id: string;
  code: string;
  description: string;
  condition: string;
}

export interface ServiceScanSystem {
  id: string;
  systemName: string;
  modelYearRange: string;
  faultCodes: ServiceScanFaultCode[];
}

export interface ServiceScanData {
  enabled?: boolean;
  vehicleName?: string;
  plate?: string;
  engineCode?: string;
  vin?: string;
  km?: number | null;
  scanDateTime?: string;
  facility?: string;
  systems: ServiceScanSystem[];
  currentOdometerKm?: number | null;
  tripDistanceKm?: number | null;
  mechanicName?: string;
  signatureText?: string;
}

export interface VehicleInfo {
  reportNo: string;
  serialNo?: number;
  date: string;
  packageType: PackageType;
  bodyType?: VehicleBodyType;
  plate: string;
  brand: string;
  model: string;
  year: number;
  km: number;
  fuel: 'Benzin' | 'Dizel' | 'Hibrit' | 'Elektrik' | 'LPG';
  transmission: 'Otomatik' | 'Manuel' | 'Yarı Otomatik';
  engineDisplacement?: string;
  color: string;
  vin: string;
  enginePowerHp: number;
  dynoMeasuredHp: number;
  dynoTorqueNm: number;
  brakeDeviationPercent: number;
  customerName: string;
  customerPhone: string;
  buyerName: string;
  expertName: string;
}

export type ReportModuleKey =
  | 'kapak'
  | 'kaportaBoya'
  | 'airbagGuvenlik'
  | 'mekanikKontrol'
  | 'testRaporlari'
  | 'servisScan'
  | 'sorguBelgeleri'
  | 'fotograflar'
  | 'belgeEkleri';

export type ReportModuleSelection = Record<ReportModuleKey, boolean>;

export interface ExpertiseReport {
  id: string;
  status: 'Taslak' | 'Tamamlandı';
  vehicle: VehicleInfo;
  bodyParts: Record<string, BodyPart>;
  chassisItems?: ChassisItem[];
  airbagItems?: AirbagItem[];
  checklist: ChecklistItem[];
  photos: PhotoItem[];
  overallSummary: string;
  motorRating?: number;
  motorNotes?: string;
  testReports?: TestReportsData;
  serviceScan?: ServiceScanData;
  queryDocuments?: QueryDocumentsData;
  moduleSelection?: Partial<ReportModuleSelection>;
  recommendation: 'Alınabilir' | 'Pazarlık / Bakım Şartlı' | 'Riskli / Tavsiye Edilmez';
}

export const BODY_PART_STATUS_META: Record<
  BodyPartStatus,
  { label: string; short: string; color: string; bgClass: string; textClass: string; borderClass: string }
> = {
  orijinal: {
    label: 'Orijinal',
    short: 'O',
    color: '#999b9e',
    bgClass: 'bg-gray-100',
    textClass: 'text-gray-700',
    borderClass: 'border-gray-300',
  },
  ezik: {
    label: 'Ezik',
    short: 'EZ',
    color: '#eab308',
    bgClass: 'bg-yellow-100',
    textClass: 'text-yellow-800',
    borderClass: 'border-yellow-400',
  },
  lokal_boya: {
    label: 'Lokal Boyalı',
    short: 'LB',
    color: '#f68b33',
    bgClass: 'bg-orange-100',
    textClass: 'text-orange-800',
    borderClass: 'border-orange-300',
  },
  boyali: {
    label: 'Boyalı',
    short: 'B',
    color: '#2f7ed1',
    bgClass: 'bg-blue-100',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-300',
  },
  degisen: {
    label: 'Değişen',
    short: 'D',
    color: '#f1523e',
    bgClass: 'bg-red-100',
    textClass: 'text-red-800',
    borderClass: 'border-red-300',
  },
  sok_tak: {
    label: 'Sök-Tak',
    short: 'ST',
    color: '#8b5cf6',
    bgClass: 'bg-violet-100',
    textClass: 'text-violet-800',
    borderClass: 'border-violet-300',
  },
  islem_gormus: {
    label: 'İşlem Görmüş',
    short: 'İG',
    color: '#ec4899',
    bgClass: 'bg-pink-100',
    textClass: 'text-pink-800',
    borderClass: 'border-pink-300',
  },
};
