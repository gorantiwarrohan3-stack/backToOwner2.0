// Coordinates are approximate placeholders. Verify each by dropping a pin in Google Maps
// before the final demo (PRD section 16, open item 1). They are internal only and never displayed.

export const WPI_CENTER = { latitude: 42.2746, longitude: -71.8068 };
export const DEFAULT_REGION = { ...WPI_CENTER, latitudeDelta: 0.0065, longitudeDelta: 0.0065 };

export type Building = {
  id: string;
  name: string;
  floors: string[];
  latitude: number;
  longitude: number;
  safeZoneId?: string;
};

export const BUILDINGS: Building[] = [
  {
    id: 'gordon',
    name: 'Gordon Library',
    floors: ['1st', '2nd', '3rd', 'Café'],
    latitude: 42.2745,
    longitude: -71.8065,
    safeZoneId: 'lib-desk',
  },
  {
    id: 'campus',
    name: 'Campus Center',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.2748,
    longitude: -71.8083,
    safeZoneId: 'cc-info',
  },
  {
    id: 'fuller',
    name: 'Fuller Labs',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.2753,
    longitude: -71.8064,
  },
  {
    id: 'higgins',
    name: 'Higgins House',
    floors: ['1st', '2nd'],
    latitude: 42.276,
    longitude: -71.809,
  },
  {
    id: 'ak',
    name: 'Atwater Kent',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.274,
    longitude: -71.807,
  },
];

export type SafeZone = {
  id: string;
  name: string;
  hours: string;
  closesAtHour: number | null;
  latitude: number;
  longitude: number;
};

export const SAFE_ZONES: SafeZone[] = [
  {
    id: 'lib-desk',
    name: 'Library Service Desk',
    hours: 'Open till 12am',
    closesAtHour: 24,
    latitude: 42.2745,
    longitude: -71.8065,
  },
  {
    id: 'cc-info',
    name: 'Campus Center Info Desk',
    hours: 'Open till 10pm',
    closesAtHour: 22,
    latitude: 42.2748,
    longitude: -71.8083,
  },
  {
    id: 'police',
    name: 'WPI Police HQ',
    hours: '24/7',
    closesAtHour: null,
    latitude: 42.2732,
    longitude: -71.8087,
  },
];
