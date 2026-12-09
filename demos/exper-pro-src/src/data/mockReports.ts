import type {
  AirbagItem,
  AirbagStatus,
  BodyPart,
  BodyPartStatus,
  ChassisItem,
  ChassisStatus,
  ChecklistItem,
  CompanyProfile,
  ExpertiseReport,
  PhotoItem,
  VehicleBodyType,
} from '../types/ekspertiz';

export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  companyName: 'POSEİDON EKSPER PRO',
  shortName: 'Poseidon Exper Pro',
  branchLocation: 'KURUMSAL OTO EKSPERTİZ',
  slogan: 'Geleceği İnşa Eden Çözümler',
  address: "Antakya / Hatay — Firma, logo ve şube bilgilerini Ayarlar'dan özelleştirebilirsiniz",
  phone: '0531 664 07 05',
  instagram: '@poseidoneksperpro',
  tseLabel: 'TSE-HYB',
  tseFooter: 'POSEİDON EKSPER PRO • BAĞIMSIZ KURUMSAL EKSPERTİZ RAPORU',
  noBranchNote: '*WEB CANLI DEMO SÜRÜMÜDÜR',
  plasticNote: 'ARACIN PLASTİK AKSAMLARI KONTROL EDİLMEMEKTEDİR.',
  validityNote: 'Bu rapor düzenlendiği 24 saat içinde geçerlidir.',
  reportAccentTheme: 'poseidon',
};

export const COMPANY_INFO = {
  name: DEFAULT_COMPANY_PROFILE.companyName,
  shortName: DEFAULT_COMPANY_PROFILE.shortName,
  slogan: DEFAULT_COMPANY_PROFILE.slogan,
  city: DEFAULT_COMPANY_PROFILE.branchLocation,
  address: DEFAULT_COMPANY_PROFILE.address,
  shortAddress: DEFAULT_COMPANY_PROFILE.address,
  phone: DEFAULT_COMPANY_PROFILE.phone,
  instagram: DEFAULT_COMPANY_PROFILE.instagram,
  tseLabel: DEFAULT_COMPANY_PROFILE.tseLabel,
  tseFooter: DEFAULT_COMPANY_PROFILE.tseFooter,
  noBranchNote: DEFAULT_COMPANY_PROFILE.noBranchNote,
  plasticNote: DEFAULT_COMPANY_PROFILE.plasticNote,
  validityNote: DEFAULT_COMPANY_PROFILE.validityNote,
};

export const VEHICLE_BODY_TYPES: VehicleBodyType[] = [
  'Sedan Otomobil',
  'Hatchback Otomobil',
  'SUV / Crossover',
  'Minibüs / Panelvan',
  'Kamyonet / Pikap',
];

export const CHASSIS_ITEM_DEFINITIONS: { id: string; label: string }[] = [
  { id: 'on_panel', label: 'ÖN PANEL' },
  { id: 'on_travers', label: 'ÖN TRAVERS' },
  { id: 'sol_on_sase', label: 'SOL ÖN ŞASE' },
  { id: 'sag_on_sase', label: 'SAĞ ÖN ŞASE' },
  { id: 'sol_on_podye', label: 'SOL ÖN PODYE' },
  { id: 'sag_on_podye', label: 'SAĞ ÖN PODYE' },
  { id: 'sol_kilic_saci', label: 'SOL KILIÇ SACI' },
  { id: 'sag_kilic_saci', label: 'SAĞ KILIÇ SACI' },
  { id: 'sol_marspiyel', label: 'SOL MARŞPİYEL' },
  { id: 'sag_marspiyel', label: 'SAĞ MARŞPİYEL' },
  { id: 'sol_tavan_diregi', label: 'SOL TAVAN DİREĞİ' },
  { id: 'sag_tavan_diregi', label: 'SAĞ TAVAN DİREĞİ' },
  { id: 'sol_ic_direk', label: 'SOL İÇ DİREK' },
  { id: 'sag_ic_direk', label: 'SAĞ İÇ DİREK' },
  { id: 'sol_arka_sase', label: 'SOL ARKA ŞASE' },
  { id: 'sag_arka_sase', label: 'SAĞ ARKA ŞASE' },
  { id: 'bagaj_havuzu', label: 'BAGAJ HAVUZU' },
  { id: 'arka_panel', label: 'ARKA PANEL' },
];

export function createDefaultChassisItems(
  overrides: Partial<Record<string, ChassisStatus>> = {}
): ChassisItem[] {
  return CHASSIS_ITEM_DEFINITIONS.map((def) => ({
    id: def.id,
    label: def.label,
    status: overrides[def.id] ?? 'orijinal',
  }));
}

export function mergeChassisItems(existing?: ChassisItem[]): ChassisItem[] {
  const byId = new Map((existing ?? []).map((item) => [item.id, item]));
  return CHASSIS_ITEM_DEFINITIONS.map((def) => ({
    id: def.id,
    label: def.label,
    status: byId.get(def.id)?.status ?? 'orijinal',
  }));
}

export const AIRBAG_ITEM_DEFINITIONS: { id: string; label: string }[] = [
  { id: 'airbag_surucu', label: 'Sürücü Airbag (Direksiyon)' },
  { id: 'airbag_yolcu', label: 'Yolcu Airbag (Ön Göğüs)' },
  { id: 'airbag_torpido_gogus', label: 'Ön Göğüs & Torpido Yüzeyi' },
  { id: 'airbag_beyin_srs', label: 'Airbag Beyni (SRS / OBD)' },
  { id: 'airbag_sol_yan', label: 'Sol Yan (Koltuk) Airbag' },
  { id: 'airbag_sag_yan', label: 'Sağ Yan (Koltuk) Airbag' },
  { id: 'airbag_sol_perde', label: 'Sol Perde (Tavan) Airbag' },
  { id: 'airbag_sag_perde', label: 'Sağ Perde (Tavan) Airbag' },
  { id: 'airbag_sol_diz', label: 'Sürücü Diz Airbag' },
  { id: 'airbag_sag_diz', label: 'Yolcu Diz Airbag' },
  { id: 'airbag_sol_kemer', label: 'Sol Emniyet Kemeri & Fişeği' },
  { id: 'airbag_sag_kemer', label: 'Sağ Emniyet Kemeri & Fişeği' },
];

export function createDefaultAirbagItems(
  overrides: Partial<Record<string, { status: AirbagStatus; note?: string }>> = {}
): AirbagItem[] {
  return AIRBAG_ITEM_DEFINITIONS.map((def) => ({
    id: def.id,
    label: def.label,
    status: overrides[def.id]?.status ?? 'orijinal',
    note: overrides[def.id]?.note ?? '',
  }));
}

export function mergeAirbagItems(existing?: AirbagItem[]): AirbagItem[] {
  const byId = new Map((existing ?? []).map((item) => [item.id, item]));
  return AIRBAG_ITEM_DEFINITIONS.map((def) => {
    const prev = byId.get(def.id);
    return {
      id: def.id,
      label: def.label,
      status: prev?.status ?? 'orijinal',
      note: prev?.note ?? '',
      photoDataUrl: prev?.photoDataUrl,
    };
  });
}

export function getNextSerialNo(reports: ExpertiseReport[]): number {
  const maxSerial = reports.reduce((max, r) => Math.max(max, r.vehicle.serialNo ?? 6869), 6869);
  return maxSerial + 1;
}

export const BODY_PART_DEFINITIONS_BY_TYPE: Record<
  VehicleBodyType,
  { id: string; name: string }[]
> = {
  'Sedan Otomobil': [
    { id: 'kaput', name: 'Motor Kaputu' },
    { id: 'tavan', name: 'Tavan' },
    { id: 'bagaj', name: 'Bagaj Kapağı' },
    { id: 'sol_on_camurluk', name: 'Sol Ön Çamurluk' },
    { id: 'sol_on_kapi', name: 'Sol Ön Kapı' },
    { id: 'sol_arka_kapi', name: 'Sol Arka Kapı' },
    { id: 'sol_arka_camurluk', name: 'Sol Arka Çamurluk' },
    { id: 'sag_on_camurluk', name: 'Sağ Ön Çamurluk' },
    { id: 'sag_on_kapi', name: 'Sağ Ön Kapı' },
    { id: 'sag_arka_kapi', name: 'Sağ Arka Kapı' },
    { id: 'sag_arka_camurluk', name: 'Sağ Arka Çamurluk' },
  ],
  'Hatchback Otomobil': [
    { id: 'kaput', name: 'Motor Kaputu' },
    { id: 'tavan', name: 'Tavan' },
    { id: 'bagaj_kapagi', name: 'Bagaj Kapağı (5. Kapı)' },
    { id: 'sol_on_camurluk', name: 'Sol Ön Çamurluk' },
    { id: 'sol_on_kapi', name: 'Sol Ön Kapı' },
    { id: 'sol_arka_kapi', name: 'Sol Arka Kapı' },
    { id: 'sol_arka_camurluk', name: 'Sol Arka Çamurluk' },
    { id: 'sag_on_camurluk', name: 'Sağ Ön Çamurluk' },
    { id: 'sag_on_kapi', name: 'Sağ Ön Kapı' },
    { id: 'sag_arka_kapi', name: 'Sağ Arka Kapı' },
    { id: 'sag_arka_camurluk', name: 'Sağ Arka Çamurluk' },
  ],
  'SUV / Crossover': [
    { id: 'kaput', name: 'Motor Kaputu' },
    { id: 'tavan', name: 'Tavan' },
    { id: 'arka_bagaj_kapisi', name: 'Arka Bagaj Kapısı' },
    { id: 'sol_on_camurluk', name: 'Sol Ön Çamurluk' },
    { id: 'sol_on_kapi', name: 'Sol Ön Kapı' },
    { id: 'sol_arka_kapi', name: 'Sol Arka Kapı' },
    { id: 'sol_arka_camurluk', name: 'Sol Arka Çamurluk' },
    { id: 'sol_maspiyel', name: 'Sol Marşpiyel' },
    { id: 'sag_on_camurluk', name: 'Sağ Ön Çamurluk' },
    { id: 'sag_on_kapi', name: 'Sağ Ön Kapı' },
    { id: 'sag_arka_kapi', name: 'Sağ Arka Kapı' },
    { id: 'sag_arka_camurluk', name: 'Sağ Arka Çamurluk' },
    { id: 'sag_maspiyel', name: 'Sağ Marşpiyel' },
  ],
  'Minibüs / Panelvan': [
    { id: 'kaput', name: 'Motor Kaputu' },
    { id: 'tavan', name: 'Tavan Sacı' },
    { id: 'sol_on_camurluk', name: 'Sol Ön Çamurluk' },
    { id: 'sol_on_kapi', name: 'Sol Ön Kapı' },
    { id: 'sol_yan_panel', name: 'Sol Yan Gövde Paneli' },
    { id: 'sol_arka_camurluk', name: 'Sol Arka Çamurluk' },
    { id: 'sag_on_camurluk', name: 'Sağ Ön Çamurluk' },
    { id: 'sag_on_kapi', name: 'Sağ Ön Kapı' },
    { id: 'sag_surgulu_kapi', name: 'Sağ Yan Sürgülü Kapı' },
    { id: 'sag_arka_camurluk', name: 'Sağ Arka Çamurluk' },
    { id: 'arka_sol_kapi', name: 'Arka Sol Çift Kapı' },
    { id: 'arka_sag_kapi', name: 'Arka Sağ Çift Kapı' },
  ],
  'Kamyonet / Pikap': [
    { id: 'kaput', name: 'Motor Kaputu' },
    { id: 'kabin_tavani', name: 'Kabin Tavanı' },
    { id: 'kasa', name: 'Kasa (Açık Kasa)' },
    { id: 'kasa_arka_kapak', name: 'Kasa Arka Kapağı' },
    { id: 'sol_on_camurluk', name: 'Sol Ön Çamurluk' },
    { id: 'sol_on_kapi', name: 'Sol Ön Kapı' },
    { id: 'sol_kasa_yan', name: 'Sol Kasa Yan Kapağı' },
    { id: 'sag_on_camurluk', name: 'Sağ Ön Çamurluk' },
    { id: 'sag_on_kapi', name: 'Sağ Ön Kapı' },
    { id: 'sag_kasa_yan', name: 'Sağ Kasa Yan Kapağı' },
  ],
};

export const BODY_PART_DEFINITIONS = BODY_PART_DEFINITIONS_BY_TYPE['Sedan Otomobil'];

export function createDefaultBodyParts(
  overrides: Partial<Record<string, { status: BodyPartStatus; micron?: number; note?: string }>> = {},
  bodyType: VehicleBodyType = 'Sedan Otomobil'
): Record<string, BodyPart> {
  const defs = BODY_PART_DEFINITIONS_BY_TYPE[bodyType] ?? BODY_PART_DEFINITIONS_BY_TYPE['Sedan Otomobil'];
  const parts: Record<string, BodyPart> = {};
  for (const def of defs) {
    const custom = overrides[def.id];
    parts[def.id] = {
      id: def.id,
      name: def.name,
      status: custom?.status ?? 'orijinal',
      micron: custom?.micron ?? 112,
      note: custom?.note ?? '',
    };
  }
  return parts;
}

const EQUIVALENT_GROUPS: string[][] = [
  ['bagaj', 'bagaj_kapagi', 'arka_bagaj_kapisi', 'kasa_arka_kapak', 'arka_sol_kapi'],
  ['tavan', 'kabin_tavani'],
  ['sol_arka_camurluk', 'sol_kasa_yan'],
  ['sag_arka_camurluk', 'sag_kasa_yan'],
  ['sol_arka_kapi', 'sol_yan_panel'],
  ['sag_arka_kapi', 'sag_surgulu_kapi'],
];

export function switchBodyPartsTemplate(
  currentParts: Record<string, BodyPart>,
  nextBodyType: VehicleBodyType
): Record<string, BodyPart> {
  const defs = BODY_PART_DEFINITIONS_BY_TYPE[nextBodyType] ?? BODY_PART_DEFINITIONS_BY_TYPE['Sedan Otomobil'];
  const nextParts: Record<string, BodyPart> = {};

  for (const def of defs) {
    let matched = currentParts[def.id];
    if (!matched) {
      const group = EQUIVALENT_GROUPS.find((g) => g.includes(def.id));
      if (group) {
        for (const candidateId of group) {
          if (currentParts[candidateId]) {
            matched = currentParts[candidateId];
            break;
          }
        }
      }
    }
    nextParts[def.id] = {
      id: def.id,
      name: def.name,
      status: matched?.status ?? 'orijinal',
      micron: matched?.micron ?? 112,
      note: matched?.note ?? '',
    };
  }
  return nextParts;
}

export function createDefaultChecklist(defaultStatus: 'ok' | 'unchecked' = 'unchecked'): ChecklistItem[] {
  const items: Omit<ChecklistItem, 'status'>[] = [
    { id: 'm1', category: 'Motor & Mekanik', label: 'Motor Yağ Kaçağı & Conta Kontrolü' },
    { id: 'm2', category: 'Motor & Mekanik', label: 'Soğutma Suyu & Radyatör Sızdırmazlık' },
    { id: 'm3', category: 'Motor & Mekanik', label: 'Turbo / İntercooler Basınç & Ses' },
    { id: 'm4', category: 'Motor & Mekanik', label: 'Triger / V Kayışı & Gergi Bilyası' },
    { id: 'm5', category: 'Motor & Mekanik', label: 'Şanzıman Geçişleri & Kavrama (Debriyaj)' },
    { id: 'a1', category: 'Alt Takım & Süspansiyon', label: 'Ön & Arka Amortisör Testi' },
    { id: 'a2', category: 'Alt Takım & Süspansiyon', label: 'Salıncak, Rotil & Rot Başı Boşlukları' },
    { id: 'a3', category: 'Alt Takım & Süspansiyon', label: 'Aks Körükleri & Şaft Kontrolü' },
    { id: 'a4', category: 'Alt Takım & Süspansiyon', label: 'Şasi Podye & Alt Taban Darbe Kontrolü' },
    { id: 'f1', category: 'Fren & Lastik', label: 'Ön & Arka Fren Disk / Balata Kalınlığı' },
    { id: 'f2', category: 'Fren & Lastik', label: 'El Freni Tutma & Hidrolik Kaçağı' },
    { id: 'f3', category: 'Fren & Lastik', label: 'Lastik Diş Derinliği & Üretim Tarihi' },
    { id: 'e1', category: 'Elektrik & Elektronik (OBD)', label: 'OBD-II Beyin Arıza Kodu Taraması' },
    { id: 'e2', category: 'Elektrik & Elektronik (OBD)', label: 'Airbag & Emniyet Kemeri Direnç Kontrolü' },
    { id: 'e3', category: 'Elektrik & Elektronik (OBD)', label: 'Akü Şarj Dinamosu & Marş Performansı' },
    { id: 'e4', category: 'Elektrik & Elektronik (OBD)', label: 'Aydınlatma, Far Ayarı & Sinyal Grubu' },
    { id: 'i1', category: 'İç Mekan & Donanım', label: 'Klima Soğutma / Isıtma Performansı' },
    { id: 'i2', category: 'İç Mekan & Donanım', label: 'Multimedya, Camlar & Ayna Kontrolleri' },
    { id: 'i3', category: 'İç Mekan & Donanım', label: 'Döşeme, Tavan & Direksiyon Yıpranma' },
    { id: 'i4', category: 'İç Mekan & Donanım', label: 'Stepne, Kriko & Trafik Seti' },
  ];

  return items.map((item) => ({ ...item, status: defaultStatus, note: '' }));
}

export function makeDemoSvgDataUrl(title: string, subtitle: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#bg)"/>
    <rect x="24" y="24" width="592" height="352" rx="16" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="8 6" opacity="0.7"/>
    <circle cx="320" cy="165" r="44" fill="${accent}" opacity="0.18"/>
    <path d="M296 175 L312 155 L326 168 L340 150 L352 175 Z" fill="${accent}"/>
    <circle cx="308" cy="150" r="6" fill="${accent}"/>
    <text x="320" y="245" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" fill="#f8fafc" text-anchor="middle">${title}</text>
    <text x="320" y="278" font-family="Inter, Arial, sans-serif" font-size="14" fill="#94a3b8" text-anchor="middle">${subtitle}</text>
    <text x="320" y="335" font-family="Inter, Arial, sans-serif" font-size="12" fill="${accent}" text-anchor="middle">POSEİDON EKSPER PRO — CANLI DEMO</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function calculateScore(report: ExpertiseReport): number {
  let score = 100;

  for (const part of Object.values(report.bodyParts)) {
    if (part.status === 'ezik') score -= 1;
    else if (part.status === 'lokal_boya') score -= 2;
    else if (part.status === 'boyali') score -= 4;
    else if (part.status === 'sok_tak') score -= 5;
    else if (part.status === 'islem_gormus') score -= 7;
    else if (part.status === 'degisen') score -= 8;
  }

  for (const item of report.checklist) {
    if (item.status === 'warning') score -= 2;
    else if (item.status === 'fault') score -= 6;
  }

  for (const ab of report.airbagItems ?? []) {
    if (ab.status === 'islemli' || ab.status === 'ariza') score -= 4;
    else if (ab.status === 'degismis') score -= 6;
    else if (ab.status === 'direncli' || ab.status === 'patlak') score -= 12;
  }

  return Math.max(15, Math.min(100, Math.round(score)));
}

export const INITIAL_REPORTS: ExpertiseReport[] = [
  {
    id: 'exp-2026-1042',
    status: 'Tamamlandı',
    vehicle: {
      reportNo: 'EXP-2026-1042',
      serialNo: 6869,
      date: '2026-11-20',
      packageType: 'VIP Gold Paket',
      bodyType: 'Hatchback Otomobil',
      plate: '31 PSN 879',
      brand: 'Opel',
      model: 'Corsa 1.4 Enjoy',
      year: 2018,
      km: 147520,
      fuel: 'Benzin',
      transmission: 'Otomatik',
      engineDisplacement: '1398 cc',
      color: 'Füme',
      vin: 'W0L0XEP68J4048291',
      enginePowerHp: 90,
      dynoMeasuredHp: 85,
      dynoTorqueNm: 130,
      brakeDeviationPercent: 4,
      customerName: 'Ahmet Yılmaz',
      customerPhone: '0532 100 20 30',
      buyerName: 'Mehmet Demir',
      expertName: 'Poseidon Eksper Uzmanı',
    },
    bodyParts: createDefaultBodyParts(
      {
        kaput: { status: 'degisen', micron: 130, note: 'Değişmiş' },
        sag_on_camurluk: { status: 'boyali', micron: 240, note: 'Boyalı' },
        sag_arka_camurluk: { status: 'lokal_boya', micron: 180, note: 'Lokal boya' },
        sol_on_kapi: { status: 'boyali', micron: 255, note: 'Boyalı' },
        sol_arka_kapi: { status: 'ezik', micron: 112, note: 'Hafif kapı gamzesi' },
      },
      'Hatchback Otomobil'
    ),
    chassisItems: createDefaultChassisItems({
      on_panel: 'degismis',
    }),
    airbagItems: createDefaultAirbagItems(),
    motorRating: 4,
    motorNotes: 'Motor performansı yaşına ve kilometresine göre %94 seviyesinde, rölanti ve devir tepkileri stabil.',
    testReports: {
      enabled: true,
      axle: {
        front: 4,
        rear: 9,
      },
      brake: {
        frontLeftKn: 2.84,
        frontRightKn: 2.27,
        rearLeftKn: 2.66,
        rearRightKn: 2.42,
        efficiency: { fl: 68, fr: 62, rl: 64, rr: 61 },
        efficiencyStatus: { fl: 'Normal', fr: 'Normal', rl: 'Normal', rr: 'Normal' },
        ovality: { fl: 4, fr: 5, rl: 3, rr: 4 },
        ovalityStatus: { fl: 'Normal', fr: 'Normal', rl: 'Normal', rr: 'Normal' },
        handbrakeLeftKn: 0.86,
        handbrakeRightKn: 0.78,
      },
      suspension: {
        frontLeftPct: 78,
        frontRightPct: 76,
        rearLeftPct: 65,
        rearRightPct: 55,
      },
      charts: {},
    },
    serviceScan: {
      enabled: true,
      engineCode: 'A14XER',
      scanDateTime: '2026-11-20 10:45',
      systems: [
        {
          id: 'sys-1',
          systemName: 'Gösterge paneli IC907',
          modelYearRange: '2015–2019',
          faultCodes: [
            {
              id: 'fc-1',
              code: 'B2282',
              description: 'Kilometre sayacı (odometre) tutarsızlık uyarısı',
              condition: 'Hafızada',
            },
          ],
        },
        {
          id: 'sys-2',
          systemName: 'Hava yastığı SRS',
          modelYearRange: '2015–2019',
          faultCodes: [],
        },
        {
          id: 'sys-3',
          systemName: 'İmmobilizer',
          modelYearRange: '2015–2019',
          faultCodes: [],
        },
        {
          id: 'sys-4',
          systemName: 'İklim kontrolü',
          modelYearRange: '2015–2019',
          faultCodes: [
            {
              id: 'fc-2',
              code: 'P1C5C',
              description: 'Klima basınç sensörü geçici sinyal sapması',
              condition: 'Aralıklı',
            },
          ],
        },
        {
          id: 'sys-5',
          systemName: 'Direksiyon kolonu modülü',
          modelYearRange: '2015–2019',
          faultCodes: [],
        },
      ],
      currentOdometerKm: 147520,
      tripDistanceKm: 412,
      mechanicName: 'Poseidon Eksper Uzmanı',
      signatureText: 'Onaylandı',
    },
    checklist: createDefaultChecklist('ok').map((item) => {
      if (item.id === 'f1') {
        return { ...item, status: 'warning', note: 'Ön fren balataları %30 seviyesinde, yakın zamanda değişim önerilir.' };
      }
      if (item.id === 'f3') {
        return { ...item, status: 'warning', note: 'Ön lastikler 2022 üretimi, diş derinliği 3.5 mm.' };
      }
      return item;
    }),
    photos: [
      {
        id: 'p1',
        title: 'Ön Çapraz Genel Görünüm',
        category: 'Dış Görünüm',
        dataUrl: makeDemoSvgDataUrl('Ön Çapraz Görünüm', '31 PSN 879 — Opel Corsa', '#38bdf8'),
        timestamp: '20.11.2026 10:15',
      },
      {
        id: 'p2',
        title: 'Sağ Ön Çamurluk Mikron Ölçümü (240 µm)',
        category: 'Hasar / Boya',
        dataUrl: makeDemoSvgDataUrl('Boya Ölçüm Cihazı: 240 µm', 'Sağ Ön Çamurluk — Boyalı', '#f97316'),
        timestamp: '20.11.2026 10:22',
      },
      {
        id: 'p3',
        title: 'Motor Bölmesi & Üst Kapak',
        category: 'Motor',
        dataUrl: makeDemoSvgDataUrl('1.4 Motor Bölmesi', 'Yağ kaçağı ve terleme yok', '#10b981'),
        timestamp: '20.11.2026 10:34',
      },
    ],
    overallSummary:
      'Araç genel mekanik ve yürüyen aksam kondisyonu oldukça iyidir. Kaput değişen, sol ön kapı ve sağ ön çamurluk boyalı, sağ arka çamurlukta lokal boya mevcuttur. Ön şase, podye, direkler ve airbagler tamamen orijinaldir.',
    recommendation: 'Alınabilir',
  },
  {
    id: 'exp-2026-1041',
    status: 'Taslak',
    vehicle: {
      reportNo: 'EXP-2026-1041',
      serialNo: 6868,
      date: '2026-11-20',
      packageType: 'Full Ekspertiz',
      bodyType: 'SUV / Crossover',
      plate: '34 EXP 482',
      brand: 'Nissan',
      model: 'Qashqai 1.3 DIG-T Skypack',
      year: 2021,
      km: 86400,
      fuel: 'Benzin',
      transmission: 'Otomatik',
      engineDisplacement: '1332 cc',
      color: 'Sedef Beyaz',
      vin: 'SJNFAAJ11U2941204',
      enginePowerHp: 158,
      dynoMeasuredHp: 151,
      dynoTorqueNm: 254,
      brakeDeviationPercent: 5,
      customerName: 'Selin Arslan',
      customerPhone: '0544 712 33 88',
      buyerName: 'Caner Öztürk',
      expertName: 'Emre Çelik',
    },
    bodyParts: createDefaultBodyParts(
      {
        sag_on_kapi: { status: 'lokal_boya', micron: 185, note: 'Kapı altı lokal temizlik boyası' },
        sol_maspiyel: { status: 'ezik', micron: 115, note: 'Kaldırım sürtme izi' },
      },
      'SUV / Crossover'
    ),
    chassisItems: createDefaultChassisItems({
      sol_marspiyel: 'ezik',
    }),
    airbagItems: createDefaultAirbagItems(),
    motorRating: 5,
    motorNotes: 'Motor gücü fabrika değerinin %96 seviyesinde, turbo ve şanzıman geçişleri kusursuz.',
    checklist: createDefaultChecklist('ok'),
    photos: [
      {
        id: 'p4',
        title: 'SUV Genel Dış Görünüm',
        category: 'Dış Görünüm',
        dataUrl: makeDemoSvgDataUrl('34 EXP 482 — Nissan Qashqai', 'SUV / Crossover Ekspertiz', '#0284c7'),
        timestamp: '20.11.2026 09:40',
      },
    ],
    overallSummary:
      'Sağ ön kapıda lokal boya ve sol marşpiyelde hafif ezik mevcuttur. Tüm airbag ve şase/podye noktaları orijinaldir.',
    recommendation: 'Alınabilir',
  },
  {
    id: 'exp-2026-1040',
    status: 'Tamamlandı',
    vehicle: {
      reportNo: 'EXP-2026-1040',
      serialNo: 6867,
      date: '2026-11-19',
      packageType: 'Standart Paket',
      bodyType: 'Sedan Otomobil',
      plate: '06 PSN 915',
      brand: 'Renault',
      model: 'Megane 1.5 Blue dCi Touch',
      year: 2022,
      km: 41800,
      fuel: 'Dizel',
      transmission: 'Otomatik',
      engineDisplacement: '1461 cc',
      color: 'Yıldız Siyah',
      vin: 'VF1RFB00868129450',
      enginePowerHp: 115,
      dynoMeasuredHp: 112,
      dynoTorqueNm: 260,
      brakeDeviationPercent: 2,
      customerName: 'Hakan Şahin',
      customerPhone: '0533 890 14 25',
      buyerName: 'Zeynep Aydın',
      expertName: 'Poseidon Eksper Uzmanı',
    },
    bodyParts: createDefaultBodyParts({}, 'Sedan Otomobil'),
    chassisItems: createDefaultChassisItems(),
    airbagItems: createDefaultAirbagItems(),
    motorRating: 5,
    motorNotes: 'Motor performansı fabrika verisine çok yakın (%97). Herhangi bir arıza veya kaçak görülmedi.',
    checklist: createDefaultChecklist('ok'),
    photos: [],
    overallSummary:
      'Araç tamamen hatasız ve boyasızdır. Tüm mekanik, elektronik, airbag ve şase kontrollerinden sorunsuz geçmiştir.',
    recommendation: 'Alınabilir',
  },
];

export const SAMPLE_PHOTO_TEMPLATES: { title: string; category: PhotoItem['category']; subtitle: string; color: string }[] = [
  { title: 'Şasi Numarası (VIN) Doğrulama', category: 'Kilometre / Şasi', subtitle: 'Ruhsat ile birebir uyumlu', color: '#3b82f6' },
  { title: 'Kilometre Gösterge Paneli', category: 'İç Mekan', subtitle: 'OBD ve TÜVTÜRK kayıtları tutarlı', color: '#10b981' },
  { title: 'Alt Takım & Lift İncelemesi', category: 'Hasar / Boya', subtitle: 'Alt taban & şasi kolları temiz', color: '#f59e0b' },
];
