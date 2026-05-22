export type FontStyle = 'sans' | 'serif' | 'display' | 'mono' | 'playful';
export type CardType = 'id-card' | 'book-label';
export type BackgroundPattern = 'gradient' | 'solid' | 'dots' | 'grid' | 'stripes' | 'doodle';
export type LayoutOrientation = 'left-photo' | 'right-photo' | 'top-photo';
export type DesignStyle = 'professional' | 'playful-doodle';

export interface CardDesignState {
  // Personal Info
  schoolName: string;
  studentName: string;
  classSection: string;
  divisionName: string; // e.g. "A" or "B" or "Div 1"
  rollNo: string;
  subject: string;
  
  // Design Settings
  cardType: CardType;
  designStyle: DesignStyle;
  primaryColor: string; // Hex color
  secondaryColor: string; // Hex color
  backgroundColor: string; // Hex bg color or gradient start
  bgPattern: BackgroundPattern;
  fontStyle: FontStyle;
  layout: LayoutOrientation;
  
  // Custom badges
  showBarcode: boolean;
  showSignatureLine: boolean;
  barcodeValue: string; // e.g. "STUD-10294"
  badgeIcon: 'edu' | 'science' | 'creative' | 'sports' | 'tech' | 'none';
  customTitle: string; // e.g. "STUDENT ID" or "LAB MANUAL LABEL"
  
  // Photo crop state
  photoUrl: string | null;
  photoRotate: number; // 0, 90, 180, 270
  photoZoom: number;   // 1.0 - 5.0
  photoPanX: number;   // Pixel offset X
  photoPanY: number;   // Pixel offset Y
}

export const INITIAL_STATE: CardDesignState = {
  schoolName: 'Marion Villa Convent ISC School',
  studentName: 'Arvind Kumar',
  classSection: '3',
  divisionName: 'A',
  rollNo: '',
  subject: '',
  cardType: 'book-label',
  designStyle: 'playful-doodle',
  primaryColor: '#075985',      // Sky 800
  secondaryColor: '#dc2626',    // Playful Red
  backgroundColor: '#faf6ee',   // Soft warm cream
  bgPattern: 'doodle',
  fontStyle: 'playful',
  layout: 'left-photo',
  showBarcode: false,
  showSignatureLine: false,
  barcodeValue: '2026-STU-12',
  badgeIcon: 'none',
  customTitle: '',
  photoUrl: null,
  photoRotate: 0,
  photoZoom: 1.25,
  photoPanX: 0,
  photoPanY: 5,
};

export const THEMES = [
  {
    name: 'Playful Kindergarten',
    primaryColor: '#0e7490', // Teal
    secondaryColor: '#db2777', // Rose red
    backgroundColor: '#faf6ee', // Cream
    bgPattern: 'doodle' as BackgroundPattern,
    fontStyle: 'playful' as FontStyle,
    designStyle: 'playful-doodle' as DesignStyle,
  },
  {
    name: 'Royal Academic',
    primaryColor: '#1e3a8a', // Deep Blue
    secondaryColor: '#d97706', // Amber gold
    backgroundColor: '#eff6ff', // Light Blue
    bgPattern: 'doodle' as BackgroundPattern,
    fontStyle: 'playful' as FontStyle,
    designStyle: 'playful-doodle' as DesignStyle,
  },
  {
    name: 'Modern Mint',
    primaryColor: '#0f766e', // Teal
    secondaryColor: '#14b8a6', // Light Teal
    backgroundColor: '#f0fdfa', // Minty
    bgPattern: 'doodle' as BackgroundPattern,
    fontStyle: 'playful' as FontStyle,
    designStyle: 'playful-doodle' as DesignStyle,
  },
  {
    name: 'Cyber Mono',
    primaryColor: '#020617', // Near Black
    secondaryColor: '#3b82f6', // Neon Blue
    backgroundColor: '#0f172a', // Slate
    bgPattern: 'doodle' as BackgroundPattern,
    fontStyle: 'playful' as FontStyle,
    designStyle: 'playful-doodle' as DesignStyle,
  },
  {
    name: 'Warm Sunset',
    primaryColor: '#9a3412', // Rust Red
    secondaryColor: '#f97316', // Orange
    backgroundColor: '#fff7ed', // Cream Orange
    bgPattern: 'doodle' as BackgroundPattern,
    fontStyle: 'playful' as FontStyle,
    designStyle: 'playful-doodle' as DesignStyle,
  }
];

export const AVATAR_PRESETS = [
  { name: 'Casual Academic (Male)', path: 'avatar_male' },
  { name: 'Casual Academic (Female)', path: 'avatar_female' },
  { name: 'Technical (Developer)', path: 'avatar_tech' },
  { name: 'Retro Scholar', path: 'avatar_retro' }
];
