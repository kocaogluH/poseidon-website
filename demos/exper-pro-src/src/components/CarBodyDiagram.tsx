import React, { useState } from 'react';
import {
  BODY_PART_STATUS_META,
  CHASSIS_STATUS_META,
  type BodyPart,
  type BodyPartStatus,
  type ChassisItem,
  type ChassisStatus,
  type VehicleBodyType,
} from '../types/ekspertiz';
import { VEHICLE_BODY_TYPES } from '../data/mockReports';
import { CheckCircle2, Info, RotateCcw } from 'lucide-react';

interface CarBodyDiagramProps {
  bodyParts: Record<string, BodyPart>;
  bodyType?: VehicleBodyType;
  chassisItems?: ChassisItem[];
  onUpdatePart?: (partId: string, patch: Partial<BodyPart>) => void;
  onUpdateChassis?: (itemId: string, status: ChassisStatus) => void;
  onChangeBodyType?: (nextType: VehicleBodyType) => void;
  onResetAll?: () => void;
  readOnly?: boolean;
}

const STATUS_KEYS: BodyPartStatus[] = [
  'orijinal',
  'ezik',
  'lokal_boya',
  'boyali',
  'degisen',
  'sok_tak',
  'islem_gormus',
];

const CORE_CYCLE: BodyPartStatus[] = ['orijinal', 'ezik', 'lokal_boya', 'boyali', 'degisen'];

interface ThreeViewCarSvgProps {
  bodyParts: Record<string, BodyPart>;
  bodyType?: VehicleBodyType;
  selectedId?: string;
  onSelect?: (id: string) => void;
  readOnly?: boolean;
  compact?: boolean;
}

const SHELL_GRAY = '#d9dbde';
const GLASS_WHITE = '#fafbfc';
const ACCENT_STROKE = '#94a3b8';
const DETAIL_DARK = '#64748b';

export const ThreeViewCarSvg: React.FC<ThreeViewCarSvgProps> = ({
  bodyParts,
  bodyType = 'Sedan Otomobil',
  selectedId,
  onSelect,
  readOnly = false,
  compact = false,
}) => {
  const getFill = (id: string) => {
    const part = bodyParts[id];
    if (!part || part.status === 'orijinal') return '#c7c9cc';
    if (part.status === 'ezik') return '#eab308';
    if (part.status === 'lokal_boya') return '#f68b33';
    if (part.status === 'boyali') return '#2f7ed1';
    if (part.status === 'degisen') return '#f1523e';
    if (part.status === 'sok_tak') return '#8b5cf6';
    return '#ec4899';
  };

  const getStroke = (id: string) => {
    if (!readOnly && selectedId === id) return '#0f172a';
    const part = bodyParts[id];
    if (!part || part.status === 'orijinal') return '#dbdde0';
    return '#ffffff';
  };

  const getStrokeWidth = (id: string) => {
    if (!readOnly && selectedId === id) return 2.2;
    return 1.1;
  };

  const partProps = (id: string) => ({
    fill: getFill(id),
    stroke: getStroke(id),
    strokeWidth: getStrokeWidth(id),
    onClick: () => !readOnly && onSelect?.(id),
    className: readOnly ? 'transition-colors' : 'cursor-pointer transition-all hover:opacity-85',
  });

  const partsList = Object.values(bodyParts);
  const dentedParts = partsList.filter((p) => p.status === 'ezik');
  const localParts = partsList.filter((p) => p.status === 'lokal_boya');
  const paintedParts = partsList.filter((p) => p.status === 'boyali');
  const replacedParts = partsList.filter((p) => p.status === 'degisen');
  const extraParts = partsList.filter(
    (p) => p.status === 'sok_tak' || p.status === 'islem_gormus'
  );
  const allOriginal =
    dentedParts.length === 0 &&
    localParts.length === 0 &&
    paintedParts.length === 0 &&
    replacedParts.length === 0 &&
    extraParts.length === 0;

  const renderStandardFrontBumper = () => (
    <g pointerEvents="none">
      <path d="M 118,6 L 134,6 L 132,12 L 120,12 Z" fill={SHELL_GRAY} />
      <path d="M 166,6 L 182,6 L 180,12 L 168,12 Z" fill={SHELL_GRAY} />
      <path
        d="M 106,16 C 106,13 110,12 115,12 L 185,12 C 190,12 194,13 194,16 L 194,30 C 194,33 190,35 185,35 L 115,35 C 110,35 106,33 106,30 Z"
        fill={SHELL_GRAY}
      />
      <path d="M 111,19 L 128,19 C 130,24 128,28 122,28 L 111,28 Z" fill={GLASS_WHITE} />
      <path d="M 189,19 L 172,19 C 170,24 172,28 178,28 L 189,28 Z" fill={GLASS_WHITE} />
    </g>
  );

  const renderStandardRearBumper = (topY: number) => (
    <g pointerEvents="none">
      <path
        d={`M 110,${topY + 4} C 110,${topY + 1} 114,${topY} 118,${topY} L 182,${topY} C 186,${topY} 190,${topY + 1} 190,${topY + 4} L 190,${topY + 18} C 190,${topY + 21} 186,${topY + 23} 182,${topY + 23} L 118,${topY + 23} C 114,${topY + 23} 110,${topY + 21} 110,${topY + 18} Z`}
        fill={SHELL_GRAY}
      />
      <path d={`M 115,${topY + 8} L 130,${topY + 8} L 130,${topY + 15} L 115,${topY + 15} Z`} fill={GLASS_WHITE} />
      <path d={`M 170,${topY + 8} L 185,${topY + 8} L 185,${topY + 15} L 170,${topY + 15} Z`} fill={GLASS_WHITE} />
    </g>
  );

  const renderStandardSideWings = (rearEndY = 284) => (
    <>
      {/* Left Wing */}
      <path
        d={`M 46,48 L 63,48 L 76,65 C 86,105 97,140 99,174 C 97,208 86,242 76,${rearEndY - 12} L 63,${rearEndY + 2} L 46,${rearEndY + 2} L 46,48 Z`}
        fill={SHELL_GRAY}
        pointerEvents="none"
      />
      <path d="M 48,50 L 62,50 L 74,66 L 78,116 L 48,116 Z" {...partProps('sol_on_camurluk')} />
      <path d="M 48,118 L 78,118 C 89,138 95,156 96,174 L 48,179 Z" {...partProps('sol_on_kapi')} />
      <path d="M 77,125 C 85,140 90,156 91,172 L 77,174 Z" fill={GLASS_WHITE} pointerEvents="none" />
      <path d="M 48,181 L 96,176 C 95,196 89,214 78,232 L 48,232 Z" {...partProps('sol_arka_kapi')} />
      <path d="M 77,180 L 91,178 C 90,194 85,209 77,222 Z" fill={GLASS_WHITE} pointerEvents="none" />
      <path d={`M 48,234 L 78,234 L 74,${rearEndY - 13} L 62,${rearEndY} L 48,${rearEndY} Z`} {...partProps('sol_arka_camurluk')} />
      <circle cx="47" cy="96" r="19" fill="#cbced2" stroke="#f4f8fc" strokeWidth="2.6" pointerEvents="none" />
      <circle cx="47" cy={rearEndY - 40} r="19" fill="#cbced2" stroke="#f4f8fc" strokeWidth="2.6" pointerEvents="none" />

      {/* Right Wing */}
      <path
        d={`M 254,48 L 237,48 L 224,65 C 214,105 203,140 201,174 C 203,208 214,242 224,${rearEndY - 12} L 237,${rearEndY + 2} L 254,${rearEndY + 2} L 254,48 Z`}
        fill={SHELL_GRAY}
        pointerEvents="none"
      />
      <path d="M 252,50 L 238,50 L 226,66 L 222,116 L 252,116 Z" {...partProps('sag_on_camurluk')} />
      <path d="M 252,118 L 222,118 C 211,138 205,156 204,174 L 252,179 Z" {...partProps('sag_on_kapi')} />
      <path d="M 223,125 C 215,140 210,156 209,172 L 223,174 Z" fill={GLASS_WHITE} pointerEvents="none" />
      <path d="M 252,181 L 204,176 C 205,196 211,214 222,232 L 252,232 Z" {...partProps('sag_arka_kapi')} />
      <path d="M 223,180 L 209,178 C 210,194 215,209 223,222 Z" fill={GLASS_WHITE} pointerEvents="none" />
      <path d={`M 252,234 L 222,234 L 226,${rearEndY - 13} L 238,${rearEndY} L 252,${rearEndY} Z`} {...partProps('sag_arka_camurluk')} />
      <circle cx="253" cy="96" r="19" fill="#cbced2" stroke="#f4f8fc" strokeWidth="2.6" pointerEvents="none" />
      <circle cx="253" cy={rearEndY - 40} r="19" fill="#cbced2" stroke="#f4f8fc" strokeWidth="2.6" pointerEvents="none" />
    </>
  );

  const renderVehicleSvg = () => {
    if (bodyType === 'Hatchback Otomobil') {
      return (
        <svg viewBox="0 0 300 310" className={`${compact ? 'max-w-[300px]' : 'max-w-[380px]'} w-full h-auto select-none`}>
          {renderStandardFrontBumper()}
          {renderStandardRearBumper(266)}
          <path
            d="M 104,70 C 104,50 116,42 150,42 C 184,42 196,50 196,70 L 192,252 C 192,261 178,264 150,264 C 122,264 108,261 108,252 Z"
            fill={SHELL_GRAY}
            pointerEvents="none"
          />
          <path d="M 108,72 C 108,54 119,47 150,47 C 181,47 192,54 192,72 L 189,112 C 166,104 134,104 111,112 Z" {...partProps('kaput')} />
          <path d="M 112,116 C 135,108 165,108 188,116 L 179,158 C 162,155 138,155 121,158 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 121,161 C 138,158 162,158 179,161 L 180,224 C 162,226 138,226 120,224 Z" {...partProps('tavan')} />
          <path d="M 120,226 L 180,226 L 184,238 L 116,238 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 113,240 L 187,240 L 189,257 C 180,262 120,262 111,257 Z" {...partProps('bagaj_kapagi')} />
          {renderStandardSideWings(262)}
        </svg>
      );
    }

    if (bodyType === 'SUV / Crossover') {
      return (
        <svg viewBox="0 0 300 332" className={`${compact ? 'max-w-[310px]' : 'max-w-[390px]'} w-full h-auto select-none`}>
          {renderStandardFrontBumper()}
          {renderStandardRearBumper(294)}
          <path
            d="M 100,66 C 100,48 114,40 150,40 C 186,40 200,48 200,66 L 198,278 C 198,286 182,289 150,289 C 118,289 102,286 102,278 Z"
            fill={SHELL_GRAY}
            pointerEvents="none"
          />
          <path d="M 105,68 C 105,51 118,45 150,45 C 182,45 195,51 195,68 L 192,116 L 108,116 Z" {...partProps('kaput')} />
          <path d="M 109,119 L 191,119 L 182,158 L 118,158 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 118,161 L 182,161 L 182,244 L 118,244 Z" {...partProps('tavan')} />
          <path d="M 114,164 L 116,164 L 116,240 L 114,240 Z" fill={DETAIL_DARK} pointerEvents="none" />
          <path d="M 184,164 L 186,164 L 186,240 L 184,240 Z" fill={DETAIL_DARK} pointerEvents="none" />
          <path d="M 118,247 L 182,247 L 186,262 L 114,262 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 110,264 L 190,264 L 192,284 C 178,288 122,288 108,284 Z" {...partProps('arka_bagaj_kapisi')} />
          {renderStandardSideWings(284)}
          <path d="M 32,118 L 44,118 L 44,232 L 32,232 Z" {...partProps('sol_maspiyel')} />
          <path d="M 256,118 L 268,118 L 268,232 L 256,232 Z" {...partProps('sag_maspiyel')} />
        </svg>
      );
    }

    if (bodyType === 'Minibüs / Panelvan') {
      return (
        <svg viewBox="0 0 300 332" className={`${compact ? 'max-w-[310px]' : 'max-w-[390px]'} w-full h-auto select-none`}>
          {/* Van Front & Rear Bumpers */}
          <g pointerEvents="none">
            <path d="M 116,6 L 132,6 L 130,11 L 118,11 Z" fill={SHELL_GRAY} />
            <path d="M 168,6 L 184,6 L 182,11 L 170,11 Z" fill={SHELL_GRAY} />
            <path d="M 104,16 C 104,12 109,11 116,11 L 184,11 C 191,11 196,12 196,16 L 196,31 C 196,35 191,37 184,37 L 116,37 C 109,37 104,35 104,31 Z" fill={SHELL_GRAY} />
            <path d="M 128,15 L 172,15 L 167,25 L 133,25 Z" fill="#a6acb6" stroke={ACCENT_STROKE} strokeWidth="0.8" />
            <path d="M 108,16 L 125,18 C 127,23 125,28 118,28 L 108,27 Z" fill={GLASS_WHITE} />
            <path d="M 192,16 L 175,18 C 173,23 175,28 182,28 L 192,27 Z" fill={GLASS_WHITE} />
            <path d="M 106,298 C 106,295 111,294 117,294 L 183,294 C 189,294 194,295 194,298 L 194,312 C 194,315 189,317 183,317 L 117,317 C 111,317 106,315 106,312 Z" fill={SHELL_GRAY} />
            <path d="M 111,304 L 125,304 L 125,310 L 111,310 Z M 175,304 L 189,304 L 189,310 L 175,310 Z" fill={GLASS_WHITE} />
            <path d="M 103,95 L 95,98 C 94,101 94,104 96,107 L 103,105 Z" fill={SHELL_GRAY} stroke={ACCENT_STROKE} strokeWidth="0.7" />
            <path d="M 197,95 L 205,98 C 206,101 206,104 204,107 L 197,105 Z" fill={SHELL_GRAY} stroke={ACCENT_STROKE} strokeWidth="0.7" />
          </g>
          <path d="M 103,58 C 103,44 114,41 150,41 C 186,41 197,44 197,58 L 197,278 C 197,287 187,290 150,290 C 113,290 103,287 103,278 Z" fill={SHELL_GRAY} pointerEvents="none" />
          <path d="M 107,60 C 107,48 119,44 150,44 C 181,44 193,48 193,60 L 191,87 C 166,82 134,82 109,87 Z" {...partProps('kaput')} />
          <path d="M 109,90 C 134,85 166,85 191,90 L 185,125 C 163,122 137,122 115,125 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 113,128 C 137,125 163,125 187,128 L 188,255 C 166,257 134,257 112,255 Z" {...partProps('tavan')} />
          <path d="M 129,136 L 129,247 M 150,135 L 150,248 M 171,136 L 171,247" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" pointerEvents="none" />
          <path d="M 106,258 C 122,259 138,259 149,259 L 149,287 C 125,287 109,285 106,277 Z" {...partProps('arka_sol_kapi')} />
          <path d="M 151,259 C 162,259 178,259 194,258 L 194,277 C 191,285 175,287 151,287 Z" {...partProps('arka_sag_kapi')} />

          {/* Left Van Wing */}
          <path d="M 38,54 C 38,48 44,46 66,46 L 78,84 L 96,126 L 96,274 C 96,283 86,288 66,288 L 38,288 Z" fill={SHELL_GRAY} pointerEvents="none" />
          <path d="M 40,55 C 40,49 46,48 66,48 L 76,80 L 78,106 L 40,106 Z" {...partProps('sol_on_camurluk')} />
          <path d="M 40,108 L 78,108 C 84,116 90,122 94,129 L 94,164 L 40,164 Z" {...partProps('sol_on_kapi')} />
          <path d="M 74,112 C 80,118 85,124 90,130 L 90,160 L 74,160 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 40,166 L 94,166 L 94,234 L 40,234 Z" {...partProps('sol_yan_panel')} />
          <path d="M 74,171 L 90,171 L 90,229 L 74,229 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 40,236 L 94,236 L 94,272 C 94,281 85,286 68,286 L 40,286 Z" {...partProps('sol_arka_camurluk')} />
          <path d="M 74,240 L 90,240 L 90,271 C 90,275 86,277 80,277 L 74,277 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <circle cx="38" cy="88" r="14.5" fill="#b0b6be" stroke="#f4f8fc" strokeWidth="2.4" pointerEvents="none" />
          <circle cx="38" cy="246" r="14.5" fill="#b0b6be" stroke="#f4f8fc" strokeWidth="2.4" pointerEvents="none" />

          {/* Right Van Wing */}
          <path d="M 262,54 C 262,48 256,46 234,46 L 222,84 L 204,126 L 204,274 C 204,283 214,288 234,288 L 262,288 Z" fill={SHELL_GRAY} pointerEvents="none" />
          <path d="M 260,55 C 260,49 254,48 234,48 L 224,80 L 222,106 L 260,106 Z" {...partProps('sag_on_camurluk')} />
          <path d="M 260,108 L 222,108 C 216,116 210,122 206,129 L 206,164 L 260,164 Z" {...partProps('sag_on_kapi')} />
          <path d="M 226,112 C 220,118 215,124 210,130 L 210,160 L 226,160 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 260,166 L 206,166 L 206,234 L 260,234 Z" {...partProps('sag_surgulu_kapi')} />
          <path d="M 226,171 L 210,171 L 210,229 L 226,229 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 236,171 L 236,179" stroke={DETAIL_DARK} strokeWidth="1.5" pointerEvents="none" />
          <path d="M 260,236 L 206,236 L 206,272 C 206,281 215,286 232,286 L 260,286 Z" {...partProps('sag_arka_camurluk')} />
          <path d="M 226,240 L 210,240 L 210,271 C 210,275 214,277 220,277 L 226,277 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <circle cx="262" cy="88" r="14.5" fill="#b0b6be" stroke="#f4f8fc" strokeWidth="2.4" pointerEvents="none" />
          <circle cx="262" cy="246" r="14.5" fill="#b0b6be" stroke="#f4f8fc" strokeWidth="2.4" pointerEvents="none" />
        </svg>
      );
    }

    if (bodyType === 'Kamyonet / Pikap') {
      return (
        <svg viewBox="0 0 300 334" className={`${compact ? 'max-w-[310px]' : 'max-w-[390px]'} w-full h-auto select-none`}>
          {/* Truck Bumpers & Mirrors */}
          <g pointerEvents="none">
            <path d="M 116,6 L 132,6 L 130,11 L 118,11 Z M 168,6 L 184,6 L 182,11 L 170,11 Z" fill={SHELL_GRAY} />
            <path d="M 104,16 C 104,12 109,11 116,11 L 184,11 C 191,11 196,12 196,16 L 196,31 C 196,35 191,37 184,37 L 116,37 C 109,37 104,35 104,31 Z" fill={SHELL_GRAY} />
            <path d="M 131,13 L 169,13 L 174,18 L 168,25 L 132,25 L 126,18 Z" fill="#9ea6b2" stroke={ACCENT_STROKE} strokeWidth="0.8" />
            <path d="M 107,14 L 124,16 L 124,26 L 107,26 Z M 193,14 L 176,16 L 176,26 L 193,26 Z" fill={GLASS_WHITE} />
            <path d="M 102,297 C 102,295 106,294 112,294 L 188,294 C 194,294 198,295 198,297 L 198,312 C 198,314 194,316 188,316 L 112,316 C 106,316 102,314 102,312 Z" fill={SHELL_GRAY} />
            <path d="M 107,300 L 125,300 L 125,310 L 107,310 Z M 175,300 L 193,300 L 193,310 L 175,310 Z" fill={GLASS_WHITE} />
            <path d="M 104,85 L 92,88 C 91,92 91,97 93,99 L 104,97 Z M 196,85 L 208,88 C 209,92 209,97 207,99 L 196,97 Z" fill={SHELL_GRAY} stroke={ACCENT_STROKE} strokeWidth="0.7" />
          </g>
          {/* Cab */}
          <path d="M 104,55 C 104,44 115,41 150,41 C 185,41 196,44 196,55 L 196,156 L 104,156 Z" fill={SHELL_GRAY} pointerEvents="none" />
          <path d="M 108,56 C 108,47 119,44 150,44 C 181,44 192,47 192,56 L 190,82 C 166,77 134,77 110,82 Z" {...partProps('kaput')} />
          <path d="M 110,85 C 134,80 166,80 190,85 L 185,116 C 163,113 137,113 115,116 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 113,119 C 137,116 163,116 187,119 L 187,151 L 113,151 Z" {...partProps('kabin_tavani')} />
          <path d="M 99,158 L 201,158 L 201,163 L 99,163 Z" fill="#4a5462" pointerEvents="none" />
          {/* Open Bed */}
          <path d="M 99,165 L 201,165 L 201,292 L 99,292 Z" fill={SHELL_GRAY} pointerEvents="none" />
          <path d="M 103,167 L 197,167 L 197,268 L 103,268 Z" {...partProps('kasa')} />
          <path d="M 118,172 L 118,263 M 134,172 L 134,263 M 150,172 L 150,263 M 166,172 L 166,263 M 182,172 L 182,263" stroke="rgba(255,255,255,0.4)" strokeWidth="0.9" pointerEvents="none" />
          <path d="M 103,270 L 197,270 L 197,289 L 103,289 Z" {...partProps('kasa_arka_kapak')} />

          {/* Left Truck Wing */}
          <path d="M 38,53 C 38,47 44,46 67,46 L 78,82 L 96,121 L 96,158 L 77,158 L 77,290 L 38,290 Z" fill={SHELL_GRAY} pointerEvents="none" />
          <path d="M 40,54 C 40,49 46,47 66,47 L 75,78 L 78,100 L 40,100 Z" {...partProps('sol_on_camurluk')} />
          <path d="M 40,102 L 78,102 C 84,110 90,118 94,126 L 94,156 L 40,156 Z" {...partProps('sol_on_kapi')} />
          <path d="M 73,106 C 79,113 85,120 90,127 L 90,152 L 73,152 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 40,158 L 98,158 L 98,164 L 40,164 Z" fill="#4a5462" pointerEvents="none" />
          <path d="M 42,166 L 75,166 L 75,289 L 42,289 Z" {...partProps('sol_kasa_yan')} />
          <circle cx="38" cy="86" r="13.5" fill="#acb2ba" stroke="#f4f8fc" strokeWidth="2.4" pointerEvents="none" />
          <circle cx="38" cy="254" r="14" fill="#acb2ba" stroke="#f4f8fc" strokeWidth="2.4" pointerEvents="none" />

          {/* Right Truck Wing */}
          <path d="M 262,53 C 262,47 256,46 233,46 L 222,82 L 204,121 L 204,158 L 223,158 L 223,290 L 262,290 Z" fill={SHELL_GRAY} pointerEvents="none" />
          <path d="M 260,54 C 260,49 254,47 234,47 L 225,78 L 222,100 L 260,100 Z" {...partProps('sag_on_camurluk')} />
          <path d="M 260,102 L 222,102 C 216,110 210,118 206,126 L 206,156 L 260,156 Z" {...partProps('sag_on_kapi')} />
          <path d="M 227,106 C 221,113 215,120 210,127 L 210,152 L 227,152 Z" fill={GLASS_WHITE} pointerEvents="none" />
          <path d="M 202,158 L 260,158 L 260,164 L 202,164 Z" fill="#4a5462" pointerEvents="none" />
          <path d="M 258,166 L 225,166 L 225,289 L 258,289 Z" {...partProps('sag_kasa_yan')} />
          <circle cx="262" cy="86" r="13.5" fill="#acb2ba" stroke="#f4f8fc" strokeWidth="2.4" pointerEvents="none" />
          <circle cx="262" cy="254" r="14" fill="#acb2ba" stroke="#f4f8fc" strokeWidth="2.4" pointerEvents="none" />
        </svg>
      );
    }

    // Default: Sedan Otomobil
    return (
      <svg viewBox="0 0 300 328" className={`${compact ? 'max-w-[310px]' : 'max-w-[390px]'} w-full h-auto select-none`}>
        {renderStandardFrontBumper()}
        {renderStandardRearBumper(291)}
        <path
          d="M 103,72 C 103,50 116,42 150,42 C 184,42 197,50 197,72 C 197,118 190,152 190,178 C 190,206 196,236 196,264 C 196,277 182,284 150,284 C 118,284 104,277 104,264 C 104,236 110,206 110,178 C 110,152 103,118 103,72 Z"
          fill={SHELL_GRAY}
          pointerEvents="none"
        />
        <path d="M 108,74 C 108,54 119,47 150,47 C 181,47 192,54 192,74 L 190,114 C 166,105 134,105 110,114 Z" {...partProps('kaput')} />
        <path d="M 111,118 C 135,109 165,109 189,118 L 179,165 C 162,162 138,162 121,165 Z" fill={GLASS_WHITE} pointerEvents="none" />
        <path d="M 121,168 C 138,165 162,165 179,168 L 178,220 C 162,222 138,222 122,220 Z" {...partProps('tavan')} />
        <path d="M 122,223 C 138,225 162,225 178,223 L 185,256 C 164,262 136,262 115,256 Z" fill={GLASS_WHITE} pointerEvents="none" />
        <path d="M 113,259 C 136,266 164,266 187,259 L 190,268 C 185,277 172,280 150,280 C 128,280 115,277 110,268 Z" {...partProps('bagaj')} />
        {renderStandardSideWings(284)}
      </svg>
    );
  };

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between text-sm font-bold text-[#1d84eb]">
        <span>Boyalı veya Değişen Parça</span>
        <span className="rounded bg-sky-100 px-2 py-0.5 text-[11px] font-extrabold text-sky-900">
          {bodyType} ({partsList.length} Metal Parça)
        </span>
      </div>
      <div
        className={`rounded border border-slate-300 bg-[#f4f8fc] ${
          compact ? 'p-3' : 'p-5'
        }`}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Left: Legend + Template Car SVG */}
          <div className="md:col-span-6 flex flex-col items-center md:items-start">
            <div className="mb-3 flex flex-wrap items-center gap-3 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-[#7d8084]">
                <span className="inline-block h-3.5 w-3.5 rounded-[2px] bg-[#999b9e]" />
                Orijinal
              </span>
              <span className="flex items-center gap-1.5 text-[#ca8a04]">
                <span className="inline-block h-3.5 w-3.5 rounded-[2px] bg-[#eab308]" />
                Ezik
              </span>
              <span className="flex items-center gap-1.5 text-[#f68b33]">
                <span className="inline-block h-3.5 w-3.5 rounded-[2px] bg-[#f68b33]" />
                Lokal Boyalı
              </span>
              <span className="flex items-center gap-1.5 text-[#2f7ed1]">
                <span className="inline-block h-3.5 w-3.5 rounded-[2px] bg-[#2f7ed1]" />
                Boyalı
              </span>
              <span className="flex items-center gap-1.5 text-[#f1523e]">
                <span className="inline-block h-3.5 w-3.5 rounded-[2px] bg-[#f1523e]" />
                Değişen
              </span>
            </div>

            {renderVehicleSvg()}
          </div>

          {/* Right: Grouped Status Bullet Summary */}
          <div className="md:col-span-6 flex flex-col justify-between pt-2 md:pt-5">
            {allOriginal ? (
              <div>
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                  <span className="inline-block h-2 w-2 bg-[#999b9e]" />
                  Orijinal ({partsList.length} Parça)
                </div>
                <p className="mt-1.5 pl-3 text-xs leading-relaxed text-slate-700">
                  • Aracın kontrol edilen tüm metal kaporta parçaları tamamen orijinaldir.
                  Değişen, boyalı veya ezik parçası bulunmamaktadır.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {dentedParts.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                      <span className="inline-block h-2 w-2 bg-[#eab308]" />
                      Ezik ({dentedParts.length})
                    </div>
                    <ul className="mt-1 grid grid-cols-1 gap-1 pl-3 text-xs text-slate-700 sm:grid-cols-2">
                      {dentedParts.map((p) => (
                        <li key={p.id}>• {p.name}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {localParts.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                      <span className="inline-block h-2 w-2 bg-[#f68b33]" />
                      Lokal Boyalı ({localParts.length})
                    </div>
                    <ul className="mt-1 grid grid-cols-1 gap-1 pl-3 text-xs text-slate-700 sm:grid-cols-2">
                      {localParts.map((p) => (
                        <li key={p.id}>
                          • {p.name} {p.micron ? `(${p.micron} µm)` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {paintedParts.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                      <span className="inline-block h-2 w-2 bg-[#2f7ed1]" />
                      Boyalı ({paintedParts.length})
                    </div>
                    <ul className="mt-1 grid grid-cols-1 gap-1 pl-3 text-xs text-slate-700 sm:grid-cols-2">
                      {paintedParts.map((p) => (
                        <li key={p.id}>
                          • {p.name} {p.micron ? `(${p.micron} µm)` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {replacedParts.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                      <span className="inline-block h-2 w-2 bg-[#f1523e]" />
                      Değişen ({replacedParts.length})
                    </div>
                    <ul className="mt-1 grid grid-cols-1 gap-1 pl-3 text-xs text-slate-700 sm:grid-cols-2">
                      {replacedParts.map((p) => (
                        <li key={p.id}>
                          • {p.name} {p.micron ? `(${p.micron} µm)` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {extraParts.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                      <span className="inline-block h-2 w-2 bg-violet-500" />
                      Sök-Tak / İşlemli ({extraParts.length})
                    </div>
                    <ul className="mt-1 grid grid-cols-1 gap-1 pl-3 text-xs text-slate-700 sm:grid-cols-2">
                      {extraParts.map((p) => (
                        <li key={p.id}>
                          • {p.name} ({BODY_PART_STATUS_META[p.status].label})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 rounded border border-slate-200 bg-white/80 px-3 py-2 text-[11px] text-slate-500">
              ★ Aracın plastik aksamları (ön ve arka tamponlar) boya ölçümüne dahil değildir.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ChassisBlueprintTemplateProps {
  chassisItems: ChassisItem[];
  onUpdateChassis?: (itemId: string, status: ChassisStatus) => void;
  readOnly?: boolean;
}

const CHASSIS_CYCLE: ChassisStatus[] = [
  'orijinal',
  'ezik',
  'uc_islemli',
  'boyali',
  'tamami_islemli',
  'degismis',
];

export const ChassisBlueprintTemplate: React.FC<ChassisBlueprintTemplateProps> = ({
  chassisItems,
  onUpdateChassis,
  readOnly = false,
}) => {
  const getItem = (id: string) => chassisItems.find((c) => c.id === id);

  const cycleItem = (id: string) => {
    if (readOnly || !onUpdateChassis) return;
    const item = getItem(id);
    const current = item?.status ?? 'orijinal';
    const idx = CHASSIS_CYCLE.indexOf(current);
    const next = CHASSIS_CYCLE[(idx + 1) % CHASSIS_CYCLE.length];
    onUpdateChassis(id, next);
  };

  const nonOrigItems = chassisItems.filter((c) => c.status !== 'orijinal');

  const hotspotPins: Array<{ id: string; label: string; top: string; left: string }> = [
    // Sol / Üst Monokok Gövde
    { id: 'sol_tavan_diregi', label: 'Sol Tavan Direği', top: '12%', left: '28%' },
    { id: 'sol_kilic_saci', label: 'Sol Kılıç Sacı', top: '18%', left: '12%' },
    { id: 'sol_on_podye', label: 'Sol Ön Podye', top: '26%', left: '11%' },
    { id: 'sol_ic_direk', label: 'Sol İç Direk', top: '27%', left: '26%' },
    { id: 'bagaj_havuzu', label: 'Bagaj Havuzu', top: '28%', left: '48%' },
    { id: 'sol_marspiyel', label: 'Sol Marşpiyel', top: '39%', left: '21%' },
    // Sağ / Alt Monokok Gövde
    { id: 'sag_tavan_diregi', label: 'Sağ Tavan Direği', top: '57%', left: '28%' },
    { id: 'sag_ic_direk', label: 'Sağ İç Direk', top: '73%', left: '27%' },
    { id: 'sag_kilic_saci', label: 'Sağ Kılıç Sacı', top: '76%', left: '46%' },
    { id: 'sag_on_podye', label: 'Sağ Ön Podye', top: '87%', left: '43%' },
    { id: 'sag_marspiyel', label: 'Sağ Marşpiyel', top: '87%', left: '23%' },
    // Sağ Şasi Merdiven Şeması (Ön -> Arka)
    { id: 'on_panel', label: 'Ön Panel', top: '8%', left: '76%' },
    { id: 'on_travers', label: 'Ön Travers', top: '17%', left: '76%' },
    { id: 'sol_on_sase', label: 'Sol Ön Şase', top: '27%', left: '66%' },
    { id: 'sag_on_sase', label: 'Sağ Ön Şase', top: '27%', left: '86%' },
    { id: 'sol_arka_sase', label: 'Sol Arka Şase', top: '69%', left: '66%' },
    { id: 'sag_arka_sase', label: 'Sağ Arka Şase', top: '69%', left: '86%' },
    { id: 'arka_panel', label: 'Arka Panel', top: '85%', left: '76%' },
  ];

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between text-sm font-bold text-[#1d84eb]">
        <span>Araç Şase, Direk &amp; Podye Kontrolleri (18 Nokta CAD)</span>
        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
          {nonOrigItems.length === 0 ? '18/18 Orijinal' : `${nonOrigItems.length} Nokta İşlemli`}
        </span>
      </div>
      <div className="rounded border border-slate-300 bg-white p-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: 3D Unibody + Ladder Frame Template with 18 Hotspot Pins */}
          <div className="lg:col-span-7">
            <div className="relative mx-auto w-full max-w-[740px] select-none overflow-hidden rounded border border-slate-200 bg-white">
              <img
                src="./sase-direk-sablon.jpg"
                alt="18 Noktalı Araç Direk, Şasi ve Podye Kontrol Şablonu"
                className="w-full h-auto block"
              />
              {hotspotPins.map((pin) => {
                const item = getItem(pin.id);
                const status = item?.status ?? 'orijinal';
                const meta = CHASSIS_STATUS_META[status];
                const isOrig = status === 'orijinal';
                return (
                  <button
                    key={pin.id}
                    type="button"
                    disabled={readOnly}
                    onClick={() => cycleItem(pin.id)}
                    style={{
                      top: pin.top,
                      left: pin.left,
                      backgroundColor: isOrig ? 'rgba(255,255,255,0.94)' : meta.color,
                      borderColor: isOrig ? '#10b981' : meta.color,
                      color: isOrig ? '#0f172a' : '#ffffff',
                    }}
                    title={`${pin.label}: ${meta.label} (Değiştirmek için tıklayın)`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9.5px] font-extrabold shadow-xs transition ${
                      readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-105'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isOrig ? 'bg-emerald-500' : 'bg-white'
                      }`}
                    />
                    {isOrig ? pin.label : `${pin.label} (${meta.short})`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: 6-Status Legend + Summary + 18-Point Control Grid */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold">
              {CHASSIS_CYCLE.map((st) => {
                const meta = CHASSIS_STATUS_META[st];
                return (
                  <span key={st} className="flex items-center gap-1" style={{ color: meta.color }}>
                    <span
                      className="inline-block h-3 w-3 rounded-[2px]"
                      style={{ backgroundColor: meta.color }}
                    />
                    {meta.label}
                  </span>
                );
              })}
            </div>

            {nonOrigItems.length === 0 ? (
              <div className="rounded border border-slate-200 bg-[#f4f8fc] p-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                  <span className="inline-block h-2 w-2 bg-[#999b9e]" />
                  Orijinal Şase, Direk ve Podye (18/18)
                </div>
                <p className="mt-1 pl-3 text-xs text-slate-700">
                  • Ön panel, travers, podyeler, kılıç sacları, marşpiyeller, iç/tavan direkleri,
                  ön/arka şaseler, bagaj havuzu ve arka panel tamamen orijinaldir.
                </p>
              </div>
            ) : (
              <div className="rounded border border-amber-300 bg-amber-50/70 p-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                  <span className="inline-block h-2 w-2 bg-[#f1523e]" />
                  İşlemli / Kusurlu Şase &amp; Direk ({nonOrigItems.length} Nokta)
                </div>
                <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 pl-3 text-xs font-semibold">
                  {nonOrigItems.map((c) => {
                    const meta = CHASSIS_STATUS_META[c.status];
                    return (
                      <li key={c.id} style={{ color: meta.color }}>
                        • {c.label}: {meta.label}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {chassisItems.map((item) => {
                const meta = CHASSIS_STATUS_META[item.status] ?? CHASSIS_STATUS_META.orijinal;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-1.5 rounded border border-slate-200 bg-slate-50/80 px-2.5 py-1.5"
                  >
                    <span className="truncate text-[10.5px] font-bold text-slate-800">{item.label}</span>
                    <select
                      disabled={readOnly}
                      value={item.status}
                      onChange={(e) => onUpdateChassis?.(item.id, e.target.value as ChassisStatus)}
                      style={{
                        backgroundColor: meta.color,
                        color: '#ffffff',
                      }}
                      className="rounded px-1.5 py-0.5 text-[10px] font-extrabold focus:outline-none cursor-pointer"
                    >
                      {CHASSIS_CYCLE.map((st) => (
                        <option key={st} value={st} className="bg-white text-slate-900 font-semibold">
                          {CHASSIS_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CarBodyDiagram: React.FC<CarBodyDiagramProps> = ({
  bodyParts,
  bodyType = 'Sedan Otomobil',
  chassisItems = [],
  onUpdatePart,
  onUpdateChassis,
  onChangeBodyType,
  onResetAll,
  readOnly = false,
}) => {
  const partsList = Object.values(bodyParts);
  const [selectedId, setSelectedId] = useState<string>(() => partsList[0]?.id ?? 'kaput');
  const selectedPart = bodyParts[selectedId] ?? partsList[0];

  const handleSelectAndCycle = (id: string) => {
    if (readOnly) return;
    setSelectedId(id);
    const current = bodyParts[id];
    if (current && onUpdatePart) {
      const idx = CORE_CYCLE.indexOf(current.status);
      const nextStatus = CORE_CYCLE[(idx + 1) % CORE_CYCLE.length];
      onUpdatePart(id, { status: nextStatus });
    }
  };

  return (
    <div className="space-y-6">
      {!readOnly && onChangeBodyType && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Araç Kasa Tipi &amp; CAD Şablonu (5 Şablon)
            </div>
            <p className="text-[11px] text-slate-500">
              Araç tipine göre kelebek kaporta şeması ve parça listesi otomatik güncellenir
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {VEHICLE_BODY_TYPES.map((bt) => {
              const active = bodyType === bt;
              return (
                <button
                  key={bt}
                  type="button"
                  onClick={() => onChangeBodyType(bt)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {bt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Butterfly Car Paint Template */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex w-full items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Araç Boya Seçenek Şablonu (Kelebek Açılım)
              </h3>
              {!readOnly && (
                <p className="text-xs text-slate-500">
                  Parçaya tıklayarak durumu değiştirin: Orijinal → Ezik → Lokal Boyalı → Boyalı → Değişen
                </p>
              )}
            </div>
            {!readOnly && onResetAll && (
              <button
                type="button"
                onClick={onResetAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Tümünü Orijinal Yap
              </button>
            )}
          </div>

          <ThreeViewCarSvg
            bodyParts={bodyParts}
            bodyType={bodyType}
            selectedId={selectedId}
            onSelect={handleSelectAndCycle}
            readOnly={readOnly}
          />
        </div>

        {/* Right: Selected Part Editor + Full Parts List */}
        <div className="lg:col-span-5 space-y-4">
          {!readOnly && selectedPart && onUpdatePart && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                    Seçili Parça
                  </span>
                  <h4 className="text-lg font-bold text-slate-900">{selectedPart.name}</h4>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    BODY_PART_STATUS_META[selectedPart.status].bgClass
                  } ${BODY_PART_STATUS_META[selectedPart.status].textClass} ${
                    BODY_PART_STATUS_META[selectedPart.status].borderClass
                  }`}
                >
                  {BODY_PART_STATUS_META[selectedPart.status].label}
                </span>
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Boya / Kaporta Durumu
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {STATUS_KEYS.map((statusKey) => {
                    const meta = BODY_PART_STATUS_META[statusKey];
                    const active = selectedPart.status === statusKey;
                    return (
                      <button
                        key={statusKey}
                        type="button"
                        onClick={() => onUpdatePart(selectedPart.id, { status: statusKey })}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="h-3 w-3 shrink-0 rounded-xs border border-white/50"
                          style={{ backgroundColor: meta.color }}
                        />
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Mikron Ölçümü (µm)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={2000}
                    placeholder="örn. 115"
                    value={selectedPart.micron ?? ''}
                    onChange={(e) =>
                      onUpdatePart(selectedPart.id, {
                        micron: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                    <Info className="h-3 w-3" /> Orijinal: 90–140 µm
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Eksper Parça Notu
                  </label>
                  <input
                    type="text"
                    placeholder="Örn: Macunsuz temizlik boyası, gamze mevcut..."
                    value={selectedPart.note ?? ''}
                    onChange={(e) => onUpdatePart(selectedPart.id, { note: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
            </div>
          )}

          {/* All Parts List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Parça Bazlı Ekspertiz Tablosu ({partsList.length} Bölge)
            </h4>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {partsList.map((part) => {
                const meta = BODY_PART_STATUS_META[part.status];
                const isSelected = !readOnly && selectedId === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    disabled={readOnly}
                    onClick={() => setSelectedId(part.id)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500'
                        : 'border-slate-100 bg-slate-50/60 hover:bg-slate-100/70'
                    } ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate font-semibold text-slate-800">{part.name}</div>
                      {part.note && (
                        <div className="truncate text-[10px] text-slate-500">{part.note}</div>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {part.micron !== undefined && (
                        <span className="text-[11px] font-medium text-slate-500">{part.micron} µm</span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${meta.bgClass} ${meta.textClass}`}
                      >
                        {part.status === 'orijinal' && <CheckCircle2 className="h-3 w-3" />}
                        {meta.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 18-Point Şase, Direk ve Podye Kontrol Şablonu */}
      {chassisItems.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <ChassisBlueprintTemplate
            chassisItems={chassisItems}
            onUpdateChassis={onUpdateChassis}
            readOnly={readOnly}
          />
        </div>
      )}
    </div>
  );
};
