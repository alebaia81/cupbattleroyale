import { ArenaThemeId, ContestantDef, EmblemPattern, LeagueId, PresetPackId } from '../types/arena';

export interface ArenaThemeMeta {
  id: ArenaThemeId;
  label: string;
  swatch: string;
  bgCenter: string;
  bgMid: string;
  bgEdge: string;
  ringRgb: [number, number, number];
  sdRingRgb: [number, number, number];
  innerRingHex: string;
  specularHex: string;
  orbitalRgba: string;
  dustRgb: string;
  bumperHex: string;
  counterHex: string;
}

export const ARENA_THEMES: Record<ArenaThemeId, ArenaThemeMeta> = {
  neon: {
    id: 'neon',
    label: 'Neon Ciano',
    swatch: '#22D3EE',
    bgCenter: '#0F172A',
    bgMid: '#090F22',
    bgEdge: '#050814',
    ringRgb: [34, 211, 238],
    sdRingRgb: [251, 191, 36],
    innerRingHex: '#E879F9',
    specularHex: '#E0F2FE',
    orbitalRgba: 'rgba(56, 189, 248, 0.06)',
    dustRgb: '186, 230, 253',
    bumperHex: '#38BDF8',
    counterHex: 'rgba(103, 232, 249, 0.92)',
  },
  champions: {
    id: 'champions',
    label: 'Notte Champions',
    swatch: '#3B82F6',
    bgCenter: '#0F1D4A',
    bgMid: '#08102B',
    bgEdge: '#030714',
    ringRgb: [96, 165, 250],
    sdRingRgb: [250, 204, 21],
    innerRingHex: '#FACC15',
    specularHex: '#EFF6FF',
    orbitalRgba: 'rgba(250, 204, 21, 0.08)',
    dustRgb: '219, 234, 254',
    bumperHex: '#FACC15',
    counterHex: 'rgba(147, 197, 253, 0.95)',
  },
  inferno: {
    id: 'inferno',
    label: 'Inferno Rosso',
    swatch: '#F43F5E',
    bgCenter: '#2A0B16',
    bgMid: '#18060D',
    bgEdge: '#090306',
    ringRgb: [251, 113, 133],
    sdRingRgb: [251, 146, 60],
    innerRingHex: '#FB923C',
    specularHex: '#FFE4E6',
    orbitalRgba: 'rgba(251, 113, 133, 0.07)',
    dustRgb: '254, 205, 211',
    bumperHex: '#FB7185',
    counterHex: 'rgba(253, 164, 175, 0.95)',
  },
  emerald: {
    id: 'emerald',
    label: 'Verde Stadio',
    swatch: '#10B981',
    bgCenter: '#092A1E',
    bgMid: '#051A13',
    bgEdge: '#020B08',
    ringRgb: [52, 211, 153],
    sdRingRgb: [250, 204, 21],
    innerRingHex: '#22D3EE',
    specularHex: '#D1FAE5',
    orbitalRgba: 'rgba(52, 211, 153, 0.07)',
    dustRgb: '167, 243, 208',
    bumperHex: '#34D399',
    counterHex: 'rgba(110, 231, 183, 0.95)',
  },
};

interface RawEntry {
  name: string;
  code: string;
  p: string;
  s: string;
  a: string;
  pat: EmblemPattern;
}

// SERIE A (20 squadre)
const SERIE_A_DATA: RawEntry[] = [
  { name: 'Inter', code: 'INT', p: '#010E80', s: '#111827', a: '#D4AF37', pat: 'stripes' },
  { name: 'AC Milan', code: 'ACM', p: '#FB090B', s: '#111827', a: '#FFFFFF', pat: 'stripes' },
  { name: 'Juventus', code: 'JUV', p: '#111827', s: '#FFFFFF', a: '#FACC15', pat: 'stripes' },
  { name: 'Napoli', code: 'NAP', p: '#12A0D7', s: '#003C82', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'AS Roma', code: 'ROM', p: '#8E1F2F', s: '#F0BC42', a: '#FFFFFF', pat: 'halves' },
  { name: 'Lazio', code: 'LAZ', p: '#87D8F7', s: '#FFFFFF', a: '#1E293B', pat: 'centerRing' },
  { name: 'Atalanta', code: 'ATA', p: '#1E71B8', s: '#111827', a: '#FFFFFF', pat: 'stripes' },
  { name: 'Fiorentina', code: 'FIO', p: '#5A2D81', s: '#FFFFFF', a: '#FACC15', pat: 'chevron' },
  { name: 'Bologna', code: 'BOL', p: '#9E1B32', s: '#1A2F5A', a: '#FFFFFF', pat: 'stripes' },
  { name: 'Torino', code: 'TOR', p: '#8A1E2F', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
  { name: 'Udinese', code: 'UDI', p: '#111827', s: '#FFFFFF', a: '#FACC15', pat: 'stripes' },
  { name: 'Genoa', code: 'GEN', p: '#9E1B32', s: '#002F6C', a: '#FACC15', pat: 'halves' },
  { name: 'Cagliari', code: 'CAG', p: '#A50021', s: '#002350', a: '#FFFFFF', pat: 'halves' },
  { name: 'Lecce', code: 'LEC', p: '#FACC15', s: '#DC2626', a: '#FFFFFF', pat: 'stripes' },
  { name: 'Hellas Verona', code: 'VER', p: '#003399', s: '#FFCD00', a: '#FFFFFF', pat: 'halves' },
  { name: 'Parma', code: 'PAR', p: '#FFFFFF', s: '#111827', a: '#FFCD00', pat: 'cross' },
  { name: 'Como', code: 'COM', p: '#0055A4', s: '#FFFFFF', a: '#38BDF8', pat: 'sash' },
  { name: 'Sassuolo', code: 'SAS', p: '#00A650', s: '#111827', a: '#FFFFFF', pat: 'stripes' },
  { name: 'Venezia', code: 'VEN', p: '#111827', s: '#F97316', a: '#16A34A', pat: 'sash' },
  { name: 'Monza', code: 'MON', p: '#E30613', s: '#FFFFFF', a: '#111827', pat: 'sash' },
];

// PREMIER LEAGUE (20 squadre)
const PREMIER_DATA: RawEntry[] = [
  { name: 'Man City', code: 'MCI', p: '#6CABDD', s: '#1C2C5B', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Arsenal', code: 'ARS', p: '#EF0107', s: '#FFFFFF', a: '#063672', pat: 'chevron' },
  { name: 'Liverpool', code: 'LIV', p: '#C8102E', s: '#00B2A9', a: '#F6EB61', pat: 'halves' },
  { name: 'Aston Villa', code: 'AVL', p: '#670E36', s: '#95BFE5', a: '#FEE505', pat: 'halves' },
  { name: 'Tottenham', code: 'TOT', p: '#FFFFFF', s: '#132257', a: '#38BDF8', pat: 'sash' },
  { name: 'Chelsea', code: 'CHE', p: '#034694', s: '#FFFFFF', a: '#DBA111', pat: 'centerRing' },
  { name: 'Newcastle', code: 'NEW', p: '#111827', s: '#FFFFFF', a: '#41B6E6', pat: 'stripes' },
  { name: 'Man United', code: 'MUN', p: '#DA291C', s: '#FBE122', a: '#111827', pat: 'halves' },
  { name: 'West Ham', code: 'WHU', p: '#7A263A', s: '#1BB1E7', a: '#FACC15', pat: 'chevron' },
  { name: 'Crystal Palace', code: 'CRY', p: '#1B458F', s: '#C4122E', a: '#FFFFFF', pat: 'stripes' },
  { name: 'Brighton', code: 'BHA', p: '#0057B8', s: '#FFFFFF', a: '#FFCD00', pat: 'stripes' },
  { name: 'Bournemouth', code: 'BOU', p: '#DA291C', s: '#111827', a: '#FACC15', pat: 'stripes' },
  { name: 'Fulham', code: 'FUL', p: '#FFFFFF', s: '#111827', a: '#DC2626', pat: 'halves' },
  { name: 'Wolves', code: 'WOL', p: '#FDB913', s: '#231F20', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Everton', code: 'EVE', p: '#003399', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
  { name: 'Brentford', code: 'BRE', p: '#E30613', s: '#FFFFFF', a: '#111827', pat: 'stripes' },
  { name: 'Nottingham Forest', code: 'NFO', p: '#DD0000', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
  { name: 'Leeds United', code: 'LEE', p: '#FFFFFF', s: '#1D428A', a: '#FFCD00', pat: 'sash' },
  { name: 'Burnley', code: 'BUR', p: '#6C1D45', s: '#99D6EA', a: '#FFFFFF', pat: 'halves' },
  { name: 'Sunderland', code: 'SUN', p: '#EB172B', s: '#FFFFFF', a: '#111827', pat: 'stripes' },
];

// LA LIGA (20 squadre)
const LIGA_DATA: RawEntry[] = [
  { name: 'Real Madrid', code: 'RMA', p: '#FFFFFF', s: '#1D4ED8', a: '#FACC15', pat: 'sash' },
  { name: 'Barcelona', code: 'BAR', p: '#A50044', s: '#004D98', a: '#EDBB00', pat: 'stripes' },
  { name: 'Atletico Madrid', code: 'ATM', p: '#CB3524', s: '#FFFFFF', a: '#272E61', pat: 'stripes' },
  { name: 'Girona', code: 'GIR', p: '#CD2534', s: '#FFFFFF', a: '#1E293B', pat: 'stripes' },
  { name: 'Athletic Bilbao', code: 'ATH', p: '#EE2523', s: '#FFFFFF', a: '#111827', pat: 'stripes' },
  { name: 'Real Sociedad', code: 'RSO', p: '#0067B1', s: '#FFFFFF', a: '#FACC15', pat: 'stripes' },
  { name: 'Real Betis', code: 'BET', p: '#0BB363', s: '#FFFFFF', a: '#FACC15', pat: 'stripes' },
  { name: 'Villarreal', code: 'VIL', p: '#FFE667', s: '#005187', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Valencia', code: 'VAL', p: '#FFFFFF', s: '#111827', a: '#F97316', pat: 'chevron' },
  { name: 'Sevilla', code: 'SEV', p: '#FFFFFF', s: '#D41920', a: '#FACC15', pat: 'sash' },
  { name: 'Alaves', code: 'ALA', p: '#00529F', s: '#FFFFFF', a: '#FACC15', pat: 'stripes' },
  { name: 'Osasuna', code: 'OSA', p: '#D91A21', s: '#0A2540', a: '#FACC15', pat: 'halves' },
  { name: 'Getafe', code: 'GET', p: '#005999', s: '#FFFFFF', a: '#DC2626', pat: 'centerRing' },
  { name: 'Celta Vigo', code: 'CELV', p: '#8AC3EE', s: '#FFFFFF', a: '#DC2626', pat: 'centerRing' },
  { name: 'Mallorca', code: 'MLL', p: '#E20613', s: '#111827', a: '#FACC15', pat: 'halves' },
  { name: 'Rayo Vallecano', code: 'RAY', p: '#FFFFFF', s: '#E51A22', a: '#111827', pat: 'sash' },
  { name: 'Espanyol', code: 'ESP', p: '#007FC8', s: '#FFFFFF', a: '#FACC15', pat: 'stripes' },
  { name: 'Levante', code: 'LEV', p: '#004D98', s: '#A50044', a: '#FACC15', pat: 'stripes' },
  { name: 'Elche', code: 'ELC', p: '#FFFFFF', s: '#007A3D', a: '#FACC15', pat: 'hoops' },
  { name: 'Real Oviedo', code: 'OVI', p: '#0055A4', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
];

// BUNDESLIGA (18 squadre)
const BUNDESLIGA_DATA: RawEntry[] = [
  { name: 'Bayern Munich', code: 'FCB', p: '#DC052D', s: '#0066B2', a: '#FFFFFF', pat: 'quarters' },
  { name: 'Bayer Leverkusen', code: 'B04', p: '#E32221', s: '#111827', a: '#FFFFFF', pat: 'sash' },
  { name: 'Borussia Dortmund', code: 'BVB', p: '#FDE100', s: '#111827', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'RB Leipzig', code: 'RBL', p: '#DD0741', s: '#FFFFFF', a: '#001F4D', pat: 'hoops' },
  { name: 'Stuttgart', code: 'VFB', p: '#FFFFFF', s: '#E32219', a: '#111827', pat: 'hoops' },
  { name: 'Eintracht Frankfurt', code: 'SGE', p: '#E1000F', s: '#111827', a: '#FFFFFF', pat: 'stripes' },
  { name: 'Hoffenheim', code: 'TSG', p: '#1C63B7', s: '#FFFFFF', a: '#38BDF8', pat: 'centerRing' },
  { name: 'Heidenheim', code: 'FCH', p: '#E30613', s: '#003875', a: '#FFFFFF', pat: 'halves' },
  { name: 'Werder Bremen', code: 'SVW', p: '#1D9053', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
  { name: 'Freiburg', code: 'SCF', p: '#111827', s: '#E30613', a: '#FFFFFF', pat: 'stripes' },
  { name: 'Augsburg', code: 'FCA', p: '#BA3733', s: '#FFFFFF', a: '#16A34A', pat: 'stripes' },
  { name: 'Wolfsburg', code: 'WOB', p: '#65B32E', s: '#FFFFFF', a: '#1E293B', pat: 'chevron' },
  { name: 'Mainz 05', code: 'M05', p: '#C3141E', s: '#FFFFFF', a: '#FACC15', pat: 'sash' },
  { name: 'Gladbach', code: 'BMG', p: '#111827', s: '#FFFFFF', a: '#16A34A', pat: 'stripes' },
  { name: 'Union Berlin', code: 'FCU', p: '#EB1923', s: '#FFFFFF', a: '#FACC15', pat: 'hoops' },
  { name: 'St. Pauli', code: 'STP', p: '#624A38', s: '#FFFFFF', a: '#E30613', pat: 'centerRing' },
  { name: 'Koln', code: 'KOE', p: '#FFFFFF', s: '#ED1C24', a: '#111827', pat: 'centerRing' },
  { name: 'Hamburger SV', code: 'HSV', p: '#005B9E', s: '#FFFFFF', a: '#111827', pat: 'quarters' },
];

// LIGUE 1 (18 squadre)
const LIGUE1_DATA: RawEntry[] = [
  { name: 'PSG', code: 'PSG', p: '#004170', s: '#DA291C', a: '#FFFFFF', pat: 'stripes' },
  { name: 'AS Monaco', code: 'ASM', p: '#E51A22', s: '#FFFFFF', a: '#D4AF37', pat: 'sash' },
  { name: 'Olympique Marsiglia', code: 'OM', p: '#FFFFFF', s: '#2FAEE0', a: '#D4AF37', pat: 'cross' },
  { name: 'Olympique Lione', code: 'OL', p: '#FFFFFF', s: '#0047A0', a: '#DA291C', pat: 'chevron' },
  { name: 'Lille', code: 'LOSC', p: '#E01E37', s: '#1B2A4A', a: '#FFFFFF', pat: 'chevron' },
  { name: 'Nizza', code: 'OGCN', p: '#CC0000', s: '#111827', a: '#FFFFFF', pat: 'stripes' },
  { name: 'Lens', code: 'RCL', p: '#FFD700', s: '#E30613', a: '#111827', pat: 'stripes' },
  { name: 'Brest', code: 'SB29', p: '#E30613', s: '#FFFFFF', a: '#111827', pat: 'halves' },
  { name: 'Rennes', code: 'SRFC', p: '#E30613', s: '#111827', a: '#FFFFFF', pat: 'halves' },
  { name: 'Tolosa', code: 'TFC', p: '#5A2D81', s: '#FFFFFF', a: '#FACC15', pat: 'stripes' },
  { name: 'Strasburgo', code: 'RCSA', p: '#009EE0', s: '#FFFFFF', a: '#1E293B', pat: 'centerRing' },
  { name: 'Nantes', code: 'FCN', p: '#FACC15', s: '#007A3D', a: '#FFFFFF', pat: 'stripes' },
  { name: 'Le Havre', code: 'HAC', p: '#87CEFA', s: '#002366', a: '#FFFFFF', pat: 'halves' },
  { name: 'Auxerre', code: 'AJA', p: '#FFFFFF', s: '#0055A4', a: '#FACC15', pat: 'cross' },
  { name: 'Angers', code: 'SCO', p: '#111827', s: '#FFFFFF', a: '#FACC15', pat: 'stripes' },
  { name: 'Lorient', code: 'FCL', p: '#F97316', s: '#111827', a: '#FFFFFF', pat: 'halves' },
  { name: 'Metz', code: 'MET', p: '#7A1E3A', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
  { name: 'Paris FC', code: 'PFC', p: '#1B3563', s: '#FFFFFF', a: '#38BDF8', pat: 'centerRing' },
];

// OLANDA — EREDIVISIE (18 squadre)
const EREDIVISIE_DATA: RawEntry[] = [
  { name: 'Ajax', code: 'AJX', p: '#FFFFFF', s: '#D2122E', a: '#111827', pat: 'stripes' },
  { name: 'PSV Eindhoven', code: 'PSV', p: '#EE1C25', s: '#FFFFFF', a: '#111827', pat: 'stripes' },
  { name: 'Feyenoord', code: 'FEY', p: '#EE1C25', s: '#FFFFFF', a: '#111827', pat: 'halves' },
  { name: 'AZ Alkmaar', code: 'AZA', p: '#DB0029', s: '#FFFFFF', a: '#111827', pat: 'sash' },
  { name: 'FC Twente', code: 'TWE', p: '#E30613', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
  { name: 'FC Utrecht', code: 'UTR', p: '#E30613', s: '#FFFFFF', a: '#111827', pat: 'sash' },
  { name: 'Go Ahead Eagles', code: 'GAE', p: '#D91A21', s: '#FACC15', a: '#FFFFFF', pat: 'stripes' },
  { name: 'NEC Nijmegen', code: 'NEC', p: '#E30613', s: '#16A34A', a: '#111827', pat: 'hoops' },
  { name: 'SC Heerenveen', code: 'HEE', p: '#0055A4', s: '#FFFFFF', a: '#E30613', pat: 'stripes' },
  { name: 'Sparta Rotterdam', code: 'SPA', p: '#E30613', s: '#FFFFFF', a: '#111827', pat: 'stripes' },
  { name: 'FC Groningen', code: 'GRO', p: '#008A44', s: '#FFFFFF', a: '#111827', pat: 'stripes' },
  { name: 'Fortuna Sittard', code: 'FOR', p: '#FACC15', s: '#008A44', a: '#FFFFFF', pat: 'stripes' },
  { name: 'PEC Zwolle', code: 'PEC', p: '#0057B8', s: '#FFFFFF', a: '#111827', pat: 'hoops' },
  { name: 'Excelsior', code: 'EXC', p: '#111827', s: '#E30613', a: '#FFFFFF', pat: 'halves' },
  { name: 'Willem II', code: 'WIL', p: '#E30613', s: '#FFFFFF', a: '#0038A8', pat: 'stripes' },
  { name: 'ADO Den Haag', code: 'ADO', p: '#00853F', s: '#FACC15', a: '#FFFFFF', pat: 'stripes' },
  { name: 'SC Cambuur', code: 'CAM', p: '#FACC15', s: '#0055A4', a: '#FFFFFF', pat: 'halves' },
  { name: 'SC Telstar', code: 'TEL', p: '#FFFFFF', s: '#0055A4', a: '#E30613', pat: 'sash' },
];

// SCOZIA — SCOTTISH PREMIERSHIP (12 squadre)
const SCOTTISH_DATA: RawEntry[] = [
  { name: 'Celtic', code: 'CEL', p: '#018749', s: '#FFFFFF', a: '#FACC15', pat: 'hoops' },
  { name: 'Rangers', code: 'RAN', p: '#1B458F', s: '#FFFFFF', a: '#E30613', pat: 'centerRing' },
  { name: 'Hearts', code: 'HEA', p: '#7A1E3A', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
  { name: 'Hibernian', code: 'HIB', p: '#007A3D', s: '#FFFFFF', a: '#111827', pat: 'halves' },
  { name: 'Aberdeen', code: 'ABE', p: '#E30613', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
  { name: 'Dundee United', code: 'DUU', p: '#F97316', s: '#111827', a: '#FFFFFF', pat: 'halves' },
  { name: 'Dundee', code: 'DUN', p: '#002F6C', s: '#FFFFFF', a: '#E30613', pat: 'centerRing' },
  { name: 'Motherwell', code: 'MOT', p: '#F59E0B', s: '#7A1E3A', a: '#FFFFFF', pat: 'hoops' },
  { name: 'St. Mirren', code: 'STM', p: '#111827', s: '#FFFFFF', a: '#E30613', pat: 'stripes' },
  { name: 'Kilmarnock', code: 'KIL', p: '#0055A4', s: '#FFFFFF', a: '#111827', pat: 'stripes' },
  { name: 'St. Johnstone', code: 'STJ', p: '#0047AB', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
  { name: 'Falkirk', code: 'FAL', p: '#002F6C', s: '#FFFFFF', a: '#E30613', pat: 'halves' },
];

const TOP5_DATA: RawEntry[] = [
  ...SERIE_A_DATA,
  ...PREMIER_DATA,
  ...LIGA_DATA,
  ...BUNDESLIGA_DATA,
  ...LIGUE1_DATA,
];

const CHAMPIONS_32_CODES = [
  'INT', 'ACM', 'JUV', 'NAP', 'ATA',
  'MCI', 'ARS', 'LIV', 'CHE', 'MUN', 'TOT',
  'RMA', 'BAR', 'ATM', 'ATH', 'VIL',
  'FCB', 'B04', 'BVB', 'RBL', 'VFB',
  'PSG', 'ASM', 'OM', 'OL',
  'AJX', 'PSV', 'FEY', 'AZA',
  'CEL', 'RAN', 'HEA',
];

const ALL_EUROPEAN_CLUBS: RawEntry[] = [
  ...TOP5_DATA,
  ...EREDIVISIE_DATA,
  ...SCOTTISH_DATA,
];

const CHAMPIONS_32_DATA: RawEntry[] = CHAMPIONS_32_CODES.map((code) =>
  ALL_EUROPEAN_CLUBS.find((entry) => entry.code === code)
).filter((entry): entry is RawEntry => Boolean(entry));

const BRAND_SVG_CODES = new Set([
  'AAPL', 'NVDA', 'META', 'AMZN', 'NFLX', 'SPOT', 'INTC',
  'AMD', 'SONY', 'BMW', 'ADS', 'TT', 'SPCX', 'GH',
]);

const COUNTRIES_DATA: RawEntry[] = [
  { name: 'Italia', code: 'ITA', p: '#009246', s: '#FFFFFF', a: '#CE2B37', pat: 'stripes' },
  { name: 'Brasile', code: 'BRA', p: '#009C3B', s: '#FFDF00', a: '#002776', pat: 'centerRing' },
  { name: 'Argentina', code: 'ARG', p: '#75AADB', s: '#FFFFFF', a: '#F6B40E', pat: 'hoops' },
  { name: 'Francia', code: 'FRA', p: '#002395', s: '#FFFFFF', a: '#ED2939', pat: 'stripes' },
  { name: 'Inghilterra', code: 'ENG', p: '#FFFFFF', s: '#CE1124', a: '#00247D', pat: 'cross' },
  { name: 'Spagna', code: 'ESP', p: '#AA151B', s: '#F1BF00', a: '#FFFFFF', pat: 'hoops' },
  { name: 'Germania', code: 'GER', p: '#111827', s: '#DD0000', a: '#FFCE00', pat: 'hoops' },
  { name: 'Portogallo', code: 'POR', p: '#006600', s: '#FF0000', a: '#FFFF00', pat: 'halves' },
  { name: 'Olanda', code: 'NED', p: '#F97316', s: '#21468B', a: '#FFFFFF', pat: 'hoops' },
  { name: 'Belgio', code: 'BEL', p: '#111827', s: '#FDDA24', a: '#EF3340', pat: 'stripes' },
  { name: 'Croazia', code: 'CRO', p: '#FF0000', s: '#FFFFFF', a: '#171796', pat: 'quarters' },
  { name: 'Uruguay', code: 'URU', p: '#0038A8', s: '#FFFFFF', a: '#FCD116', pat: 'hoops' },
  { name: 'Colombia', code: 'COL', p: '#FCD116', s: '#003893', a: '#CE1126', pat: 'hoops' },
  { name: 'Giappone', code: 'JPN', p: '#FFFFFF', s: '#BC002D', a: '#1E293B', pat: 'centerRing' },
  { name: 'Corea del Sud', code: 'KOR', p: '#FFFFFF', s: '#CD2E3A', a: '#0047A0', pat: 'centerRing' },
  { name: 'Stati Uniti', code: 'USA', p: '#0A3161', s: '#B31942', a: '#FFFFFF', pat: 'hoops' },
  { name: 'Messico', code: 'MEX', p: '#006847', s: '#FFFFFF', a: '#CE1126', pat: 'stripes' },
  { name: 'Canada', code: 'CAN', p: '#FF0000', s: '#FFFFFF', a: '#111827', pat: 'stripes' },
  { name: 'Marocco', code: 'MAR', p: '#C1272D', s: '#006233', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Senegal', code: 'SEN', p: '#00853F', s: '#FDEF42', a: '#E31B23', pat: 'stripes' },
  { name: 'Nigeria', code: 'NGA', p: '#008751', s: '#FFFFFF', a: '#FACC15', pat: 'stripes' },
  { name: 'Egitto', code: 'EGY', p: '#CE1126', s: '#FFFFFF', a: '#111827', pat: 'hoops' },
  { name: 'Australia', code: 'AUS', p: '#00008B', s: '#FFCD00', a: '#FFFFFF', pat: 'quarters' },
  { name: 'Svizzera', code: 'SUI', p: '#D52B1E', s: '#FFFFFF', a: '#111827', pat: 'cross' },
  { name: 'Danimarca', code: 'DEN', p: '#C60C30', s: '#FFFFFF', a: '#111827', pat: 'cross' },
  { name: 'Svezia', code: 'SWE', p: '#006AA7', s: '#FECC00', a: '#FFFFFF', pat: 'cross' },
  { name: 'Norvegia', code: 'NOR', p: '#BA0C2F', s: '#00205B', a: '#FFFFFF', pat: 'cross' },
  { name: 'Polonia', code: 'POL', p: '#FFFFFF', s: '#DC143C', a: '#111827', pat: 'hoops' },
  { name: 'Ucraina', code: 'UKR', p: '#0057B7', s: '#FFD700', a: '#FFFFFF', pat: 'hoops' },
  { name: 'Turchia', code: 'TUR', p: '#E30A17', s: '#FFFFFF', a: '#111827', pat: 'centerRing' },
  { name: 'Grecia', code: 'GRE', p: '#0D5EAF', s: '#FFFFFF', a: '#1E293B', pat: 'hoops' },
  { name: 'Serbia', code: 'SRB', p: '#C6363C', s: '#0C4076', a: '#FFFFFF', pat: 'hoops' },
  { name: 'Austria', code: 'AUT', p: '#ED2939', s: '#FFFFFF', a: '#111827', pat: 'hoops' },
  { name: 'Rep. Ceca', code: 'CZE', p: '#11457E', s: '#D7141A', a: '#FFFFFF', pat: 'chevron' },
  { name: 'Scozia', code: 'SCO', p: '#005EB8', s: '#FFFFFF', a: '#1E293B', pat: 'sash' },
  { name: 'Galles', code: 'WAL', p: '#00AB39', s: '#D30731', a: '#FFFFFF', pat: 'hoops' },
  { name: 'Irlanda', code: 'IRL', p: '#169B62', s: '#FFFFFF', a: '#FF883E', pat: 'stripes' },
  { name: 'Cile', code: 'CHI', p: '#D52B1E', s: '#FFFFFF', a: '#0039A6', pat: 'halves' },
  { name: 'Ecuador', code: 'ECU', p: '#FFD100', s: '#034EA2', a: '#ED1C24', pat: 'hoops' },
  { name: 'Perù', code: 'PER', p: '#D91023', s: '#FFFFFF', a: '#111827', pat: 'stripes' },
  { name: 'Paraguay', code: 'PAR', p: '#D52B1E', s: '#FFFFFF', a: '#0038A8', pat: 'hoops' },
  { name: 'Venezuela', code: 'VEN', p: '#FCE300', s: '#00247D', a: '#CF142B', pat: 'hoops' },
  { name: 'Costa Rica', code: 'CRC', p: '#002B7F', s: '#CE1126', a: '#FFFFFF', pat: 'hoops' },
  { name: 'Giamaica', code: 'JAM', p: '#009B3A', s: '#FED100', a: '#111827', pat: 'sash' },
  { name: 'Camerun', code: 'CMR', p: '#007A5E', s: '#CE1126', a: '#FCD116', pat: 'stripes' },
  { name: 'Ghana', code: 'GHA', p: '#CE1126', s: '#FCD116', a: '#006B3F', pat: 'hoops' },
  { name: "Costa d'Avorio", code: 'CIV', p: '#F77F00', s: '#FFFFFF', a: '#009E60', pat: 'stripes' },
  { name: 'Algeria', code: 'ALG', p: '#006233', s: '#FFFFFF', a: '#D21034', pat: 'halves' },
  { name: 'Tunisia', code: 'TUN', p: '#E70013', s: '#FFFFFF', a: '#111827', pat: 'centerRing' },
  { name: 'Sudafrica', code: 'RSA', p: '#007A4D', s: '#FFB612', a: '#DE3831', pat: 'chevron' },
  { name: 'Iran', code: 'IRN', p: '#239F40', s: '#FFFFFF', a: '#DA0000', pat: 'hoops' },
  { name: 'Arabia Saudita', code: 'KSA', p: '#006C35', s: '#FFFFFF', a: '#FACC15', pat: 'centerRing' },
  { name: 'Qatar', code: 'QAT', p: '#8A1538', s: '#FFFFFF', a: '#FACC15', pat: 'halves' },
  { name: 'Emirati Arabi', code: 'UAE', p: '#00732F', s: '#FFFFFF', a: '#FF0000', pat: 'hoops' },
  { name: 'Cina', code: 'CHN', p: '#DE2910', s: '#FFDE00', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'India', code: 'IND', p: '#FF9933', s: '#FFFFFF', a: '#138808', pat: 'hoops' },
  { name: 'Indonesia', code: 'IDN', p: '#FF0000', s: '#FFFFFF', a: '#111827', pat: 'hoops' },
  { name: 'Thailandia', code: 'THA', p: '#A51931', s: '#FFFFFF', a: '#2D2A4A', pat: 'hoops' },
  { name: 'Vietnam', code: 'VIE', p: '#DA251D', s: '#FFFF00', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Nuova Zelanda', code: 'NZL', p: '#111827', s: '#FFFFFF', a: '#00247D', pat: 'quarters' },
  { name: 'Islanda', code: 'ISL', p: '#02529C', s: '#FFFFFF', a: '#DC1E35', pat: 'cross' },
  { name: 'Finlandia', code: 'FIN', p: '#FFFFFF', s: '#003580', a: '#1E293B', pat: 'cross' },
  { name: 'Ungheria', code: 'HUN', p: '#CD2A3E', s: '#FFFFFF', a: '#436F4D', pat: 'hoops' },
  { name: 'Romania', code: 'ROU', p: '#002B7F', s: '#FCD116', a: '#CE1126', pat: 'stripes' },
];

const TECH_DATA: RawEntry[] = [
  { name: 'Apple', code: 'AAPL', p: '#1E293B', s: '#94A3B8', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Google', code: 'GOOG', p: '#4285F4', s: '#34A853', a: '#FBBC05', pat: 'quarters' },
  { name: 'NVIDIA', code: 'NVDA', p: '#76B900', s: '#111827', a: '#FFFFFF', pat: 'chevron' },
  { name: 'Microsoft', code: 'MSFT', p: '#F25022', s: '#00A4EF', a: '#7FBA00', pat: 'quarters' },
  { name: 'Meta', code: 'META', p: '#0668E1', s: '#0082FB', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Amazon', code: 'AMZN', p: '#232F3E', s: '#FF9900', a: '#FFFFFF', pat: 'chevron' },
  { name: 'Tesla', code: 'TSLA', p: '#CC0000', s: '#111827', a: '#FFFFFF', pat: 'sash' },
  { name: 'OpenAI', code: 'OAI', p: '#10A37F', s: '#0F172A', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Netflix', code: 'NFLX', p: '#E50914', s: '#141414', a: '#FFFFFF', pat: 'sash' },
  { name: 'Spotify', code: 'SPOT', p: '#1DB954', s: '#191414', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Adobe', code: 'ADBE', p: '#FF0000', s: '#FFFFFF', a: '#111827', pat: 'halves' },
  { name: 'Intel', code: 'INTC', p: '#0071C5', s: '#00C7FD', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'AMD', code: 'AMD', p: '#ED1C24', s: '#111827', a: '#FFFFFF', pat: 'chevron' },
  { name: 'Sony', code: 'SONY', p: '#111827', s: '#003791', a: '#FFFFFF', pat: 'sash' },
  { name: 'Samsung', code: 'SAMS', p: '#1428A0', s: '#FFFFFF', a: '#38BDF8', pat: 'centerRing' },
  { name: 'Nintendo', code: 'NTDO', p: '#E60012', s: '#FFFFFF', a: '#111827', pat: 'hoops' },
  { name: 'BMW', code: 'BMW', p: '#0066B1', s: '#FFFFFF', a: '#111827', pat: 'quarters' },
  { name: 'Ferrari', code: 'FERR', p: '#DC0000', s: '#FFF200', a: '#111827', pat: 'chevron' },
  { name: 'Porsche', code: 'PORS', p: '#D5001C', s: '#FACC15', a: '#111827', pat: 'quarters' },
  { name: 'Nike', code: 'NKE', p: '#111827', s: '#FFFFFF', a: '#F97316', pat: 'sash' },
  { name: 'Adidas', code: 'ADS', p: '#111827', s: '#FFFFFF', a: '#38BDF8', pat: 'stripes' },
  { name: 'YouTube', code: 'YT', p: '#FF0000', s: '#1F2937', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'TikTok', code: 'TT', p: '#111827', s: '#25F4EE', a: '#FE2C55', pat: 'halves' },
  { name: 'Discord', code: 'DISC', p: '#5865F2', s: '#23272A', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Stripe', code: 'STRP', p: '#635BFF', s: '#0A2540', a: '#FFFFFF', pat: 'sash' },
  { name: 'SpaceX', code: 'SPCX', p: '#005288', s: '#111827', a: '#FFFFFF', pat: 'sash' },
  { name: 'Red Bull', code: 'RBR', p: '#1E2A5E', s: '#DB0A40', a: '#FCD700', pat: 'quarters' },
  { name: 'Rolex', code: 'RLX', p: '#006039', s: '#A37E2C', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'Lego', code: 'LEGO', p: '#D01012', s: '#FFCF00', a: '#FFFFFF', pat: 'centerRing' },
  { name: 'GitHub', code: 'GH', p: '#161B22', s: '#FFFFFF', a: '#58A6FF', pat: 'centerRing' },
  { name: 'Airbnb', code: 'ABNB', p: '#FF5A5F', s: '#FFFFFF', a: '#484848', pat: 'centerRing' },
  { name: 'Uber', code: 'UBER', p: '#09091A', s: '#FFFFFF', a: '#22D3EE', pat: 'quarters' },
];

export const LEAGUE_META: {
  id: LeagueId;
  label: string;
  shortLabel: string;
  count: number;
}[] = [
  { id: 'seriea', label: 'Serie A', shortLabel: 'Serie A (20)', count: SERIE_A_DATA.length },
  { id: 'premier', label: 'Premier League', shortLabel: 'Premier (20)', count: PREMIER_DATA.length },
  { id: 'liga', label: 'La Liga', shortLabel: 'La Liga (20)', count: LIGA_DATA.length },
  { id: 'bundesliga', label: 'Bundesliga', shortLabel: 'Bundesliga (18)', count: BUNDESLIGA_DATA.length },
  { id: 'ligue1', label: 'Ligue 1', shortLabel: 'Ligue 1 (18)', count: LIGUE1_DATA.length },
  { id: 'eredivisie', label: 'Olanda Eredivisie', shortLabel: 'Olanda (18)', count: EREDIVISIE_DATA.length },
  { id: 'scottish', label: 'Scozia Premiership', shortLabel: 'Scozia (12)', count: SCOTTISH_DATA.length },
];

const LEAGUE_DATA_MAP: Record<LeagueId, RawEntry[]> = {
  seriea: SERIE_A_DATA,
  premier: PREMIER_DATA,
  liga: LIGA_DATA,
  bundesliga: BUNDESLIGA_DATA,
  ligue1: LIGUE1_DATA,
  eredivisie: EREDIVISIE_DATA,
  scottish: SCOTTISH_DATA,
};

export function getLeaguesTeamCount(leagues: LeagueId[]): number {
  const active = leagues.length > 0 ? leagues : (['seriea', 'premier'] as LeagueId[]);
  return active.reduce((sum, id) => sum + (LEAGUE_DATA_MAP[id]?.length ?? 0), 0);
}

export const PRESET_META: Record<
  Exclude<PresetPackId, 'custom'>,
  {
    label: string;
    defaultCount: number;
    titlePrefix: string;
    titleHighlight: string;
    counterLabel: string;
  }
> = {
  top5: {
    label: 'Top 5 Campionati (96)',
    defaultCount: 96,
    titlePrefix: 'QUALE SQUADRA',
    titleHighlight: 'VINCERÀ?',
    counterLabel: 'SQUADRE RIMASTE',
  },
  champions32: {
    label: 'Champions Top 32',
    defaultCount: 32,
    titlePrefix: 'CHI VINCE LA',
    titleHighlight: 'CHAMPIONS?',
    counterLabel: 'CLUB RIMASTI',
  },
  seriea: {
    label: 'Serie A (20)',
    defaultCount: 20,
    titlePrefix: 'CHI VINCERÀ',
    titleHighlight: 'LA SERIE A?',
    counterLabel: 'SQUADRE RIMASTE',
  },
  premier: {
    label: 'Premier League (20)',
    defaultCount: 20,
    titlePrefix: 'CHI VINCERÀ',
    titleHighlight: 'LA PREMIER?',
    counterLabel: 'SQUADRE RIMASTE',
  },
  liga: {
    label: 'La Liga (20)',
    defaultCount: 20,
    titlePrefix: 'CHI VINCERÀ',
    titleHighlight: 'LA LIGA?',
    counterLabel: 'SQUADRE RIMASTE',
  },
  bundesliga: {
    label: 'Bundesliga (18)',
    defaultCount: 18,
    titlePrefix: 'CHI VINCERÀ',
    titleHighlight: 'LA BUNDESLIGA?',
    counterLabel: 'SQUADRE RIMASTE',
  },
  ligue1: {
    label: 'Ligue 1 (18)',
    defaultCount: 18,
    titlePrefix: 'CHI VINCERÀ',
    titleHighlight: 'LA LIGUE 1?',
    counterLabel: 'SQUADRE RIMASTE',
  },
  eredivisie: {
    label: 'Olanda (18)',
    defaultCount: 18,
    titlePrefix: 'CHI VINCERÀ',
    titleHighlight: "L'OLANDA?",
    counterLabel: 'SQUADRE RIMASTE',
  },
  scottish: {
    label: 'Scozia (12)',
    defaultCount: 12,
    titlePrefix: 'CHI VINCERÀ',
    titleHighlight: 'LA SCOZIA?',
    counterLabel: 'SQUADRE RIMASTE',
  },
  duel: {
    label: 'Duello Leghe',
    defaultCount: 40,
    titlePrefix: 'CHI DOMINA',
    titleHighlight: 'L’EUROPA?',
    counterLabel: 'SQUADRE RIMASTE',
  },
  countries: {
    label: 'Nazionali (64)',
    defaultCount: 64,
    titlePrefix: 'QUALE NAZIONALE',
    titleHighlight: 'VINCERÀ?',
    counterLabel: 'NAZIONALI RIMASTE',
  },
  tech: {
    label: 'Brand & Tech (32)',
    defaultCount: 32,
    titlePrefix: 'QUALE BRAND',
    titleHighlight: 'VINCERÀ?',
    counterLabel: 'BRAND RIMASTI',
  },
};

export function getPresetFixedCount(
  pack: Exclude<PresetPackId, 'custom'>,
  selectedLeagues: LeagueId[] = ['seriea', 'premier']
): number {
  if (pack === 'duel') {
    return getLeaguesTeamCount(selectedLeagues);
  }
  return PRESET_META[pack].defaultCount;
}

export function buildPresetContestants(
  pack: Exclude<PresetPackId, 'custom'>,
  _count: number,
  selectedLeagues: LeagueId[] = ['seriea', 'premier']
): ContestantDef[] {
  let source: RawEntry[];
  let category: 'club' | 'country' | 'brand' = 'club';

  switch (pack) {
    case 'seriea':
      source = SERIE_A_DATA;
      break;
    case 'premier':
      source = PREMIER_DATA;
      break;
    case 'liga':
      source = LIGA_DATA;
      break;
    case 'bundesliga':
      source = BUNDESLIGA_DATA;
      break;
    case 'ligue1':
      source = LIGUE1_DATA;
      break;
    case 'eredivisie':
      source = EREDIVISIE_DATA;
      break;
    case 'scottish':
      source = SCOTTISH_DATA;
      break;
    case 'duel': {
      const leagues = selectedLeagues.length > 0 ? selectedLeagues : (['seriea', 'premier'] as LeagueId[]);
      source = leagues.flatMap((id) => LEAGUE_DATA_MAP[id] ?? []);
      break;
    }
    case 'countries':
      source = COUNTRIES_DATA;
      category = 'country';
      break;
    case 'tech':
      source = TECH_DATA;
      category = 'brand';
      break;
    case 'top5':
    default:
      source = TOP5_DATA;
      break;
    case 'champions32':
      source = CHAMPIONS_32_DATA;
      break;
  }

  const result: ContestantDef[] = [];
  for (let i = 0; i < source.length; i++) {
    const base = source[i];
    const imageUrl =
      category === 'club'
        ? `${import.meta.env.BASE_URL}logos/${base.code}.png`
        : category === 'country'
          ? `${import.meta.env.BASE_URL}logos/nations/${base.code}.png`
          : `${import.meta.env.BASE_URL}logos/brands/${base.code}.${BRAND_SVG_CODES.has(base.code) ? 'svg' : 'png'}`;

    result.push({
      id: `${pack}-${i}-${base.code}`,
      name: base.name,
      shortCode: base.code,
      primaryColor: base.p,
      secondaryColor: base.s,
      accentColor: base.a,
      pattern: base.pat,
      category,
      imageUrl,
    });
  }
  return result;
}
