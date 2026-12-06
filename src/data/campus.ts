// Extra buildings: names and positions from OpenStreetMap (approximate, building centers).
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
    latitude: 42.274338476826536,
    longitude: -71.80596972872065,
    safeZoneId: 'lib-desk',
  },
  {
    id: 'campus',
    name: 'Campus Center',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.27489580579748,
    longitude: -71.8075360771699,
    safeZoneId: 'cc-info',
  },
  {
    id: 'fuller',
    name: 'Fuller Labs',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.27532769244264,
    longitude: -71.80519723685435,
  },
  {
    id: 'higgins',
    name: 'Higgins House',
    floors: ['1st', '2nd'],
    latitude: 42.275588238475166,
    longitude: -71.80833408044133,
  },
  {
    id: 'ak',
    name: 'Atwater Kent',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.27533844697094,
    longitude: -71.80651968840962,
  },
  {
    id: '85-prescott-street',
    name: '85 Prescott Street',
    floors: ['1st', '2nd', '3rd', '4th'],
    latitude: 42.276172,
    longitude: -71.799985,
  },
  {
    id: 'alden-memorial',
    name: 'Alden Memorial',
    floors: ['1st', '2nd', '3rd', '4th'],
    latitude: 42.273203,
    longitude: -71.808427,
  },
  {
    id: 'bartlett-center',
    name: 'Bartlett Center',
    floors: ['1st', '2nd'],
    latitude: 42.273736,
    longitude: -71.808931,
  },
  {
    id: 'boutin-hall',
    name: 'Boutin Hall',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.269976,
    longitude: -71.81214,
  },
  {
    id: 'boynton-hall',
    name: 'Boynton Hall',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.27348,
    longitude: -71.80735,
  },
  {
    id: 'collegiate-religious-center',
    name: 'Collegiate Religious Center',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272262,
    longitude: -71.809354,
  },
  {
    id: 'east-hall',
    name: 'East Hall',
    floors: ['1st', '2nd', '3rd', '4th', '5th'],
    latitude: 42.273935,
    longitude: -71.805082,
  },
  {
    id: 'elbridge-house',
    name: 'Elbridge House',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.271901,
    longitude: -71.807004,
  },
  {
    id: 'ellsworth-apartments',
    name: 'Ellsworth Apartments',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272782,
    longitude: -71.810722,
  },
  {
    id: 'faraday-hall',
    name: 'Faraday Hall',
    floors: ['1st', '2nd', '3rd', '4th'],
    latitude: 42.274969,
    longitude: -71.801228,
  },
  {
    id: 'founders-hall',
    name: 'Founders Hall',
    floors: ['1st', '2nd', '3rd', '4th'],
    latitude: 42.273128,
    longitude: -71.805222,
  },
  {
    id: 'fuller-apartments',
    name: 'Fuller Apartments',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272647,
    longitude: -71.80967,
  },
  {
    id: 'gateway-park-i',
    name: 'Gateway Park I',
    floors: ['1st', '2nd', '3rd', '4th'],
    latitude: 42.275416,
    longitude: -71.798914,
  },
  {
    id: 'gateway-park-ii',
    name: 'Gateway Park II',
    floors: ['1st', '2nd', '3rd', '4th'],
    latitude: 42.274705,
    longitude: -71.798975,
  },
  {
    id: 'global-project-center',
    name: 'Global Project Center',
    floors: ['1st', '2nd'],
    latitude: 42.274245,
    longitude: -71.807594,
  },
  {
    id: 'goddard-hall',
    name: 'Goddard Hall',
    floors: ['1st', '2nd', '3rd', '4th'],
    latitude: 42.275768,
    longitude: -71.807863,
  },
  {
    id: 'hackfeld-house',
    name: 'Hackfeld House',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272504,
    longitude: -71.812115,
  },
  {
    id: 'harrington-auditorium',
    name: 'Harrington Auditorium',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.274471,
    longitude: -71.80964,
  },
  {
    id: 'higgins-laboratories',
    name: 'Higgins Laboratories',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.274177,
    longitude: -71.808225,
  },
  {
    id: 'innovation-studio',
    name: 'Innovation Studio',
    floors: ['1st', '2nd'],
    latitude: 42.274357,
    longitude: -71.808849,
  },
  {
    id: 'institute-hall',
    name: 'Institute Hall',
    floors: ['1st', '2nd', '3rd', '4th'],
    latitude: 42.272298,
    longitude: -71.805577,
  },
  {
    id: 'international-house',
    name: 'International House',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272351,
    longitude: -71.809899,
  },
  {
    id: 'kaven-hall',
    name: 'Kaven Hall',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.274907,
    longitude: -71.805806,
  },
  {
    id: 'little-theatre',
    name: 'Little Theatre',
    floors: ['1st'],
    latitude: 42.273051,
    longitude: -71.809055,
  },
  {
    id: 'messenger-hall',
    name: 'Messenger Hall',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.274377,
    longitude: -71.808829,
  },
  {
    id: 'oasis-cultural-center',
    name: 'OASIS Cultural Center',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272119,
    longitude: -71.808872,
  },
  {
    id: 'olin-hall',
    name: 'Olin Hall',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.274995,
    longitude: -71.807931,
  },
  {
    id: 'power-house',
    name: 'Power House',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.27383,
    longitude: -71.807365,
  },
  {
    id: 'stem-education-center',
    name: 'STEM Education Center',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272198,
    longitude: -71.807935,
  },
  {
    id: 'salisbury-house',
    name: 'Salisbury House',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272119,
    longitude: -71.801904,
  },
  {
    id: 'salisbury-laboratories',
    name: 'Salisbury Laboratories',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.274644,
    longitude: -71.807101,
  },
  {
    id: 'sanford-riley-hall',
    name: 'Sanford Riley Hall',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.273216,
    longitude: -71.809027,
  },
  {
    id: 'schussler-house',
    name: 'Schussler House',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272279,
    longitude: -71.80887,
  },
  {
    id: 'sports-recreation-center',
    name: 'Sports & Recreation Center',
    floors: ['1st', '2nd'],
    latitude: 42.27419,
    longitude: -71.810611,
  },
  {
    id: 'stoddard-hall-a',
    name: 'Stoddard Hall A',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272614,
    longitude: -71.811614,
  },
  {
    id: 'stoddard-hall-b',
    name: 'Stoddard Hall B',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272954,
    longitude: -71.811779,
  },
  {
    id: 'stoddard-hall-c',
    name: 'Stoddard Hall C',
    floors: ['1st', '2nd', '3rd', '4th'],
    latitude: 42.272737,
    longitude: -71.812085,
  },
  {
    id: 'stratton-hall',
    name: 'Stratton Hall',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.273926,
    longitude: -71.807659,
  },
  {
    id: 'student-development-counseling-center',
    name: 'Student Development & Counseling Center',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.271786,
    longitude: -71.811089,
  },
  {
    id: 'trowbridge-house',
    name: 'Trowbridge House',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.272531,
    longitude: -71.810442,
  },
  {
    id: 'unity-hall',
    name: 'Unity Hall',
    floors: ['1st', '2nd', '3rd', '4th', '5th'],
    latitude: 42.273726,
    longitude: -71.8062,
  },
  {
    id: 'washburn-shops',
    name: 'Washburn Shops',
    floors: ['1st', '2nd', '3rd'],
    latitude: 42.273917,
    longitude: -71.807182,
  },
];

export type SafeZone = {
  id: string;
  name: string;
  hours: string;
  closesAtHour: number | null;
  /** Static walk estimate (minutes) used when the user's location is unknown. */
  staticWalkMin: number;
  latitude: number;
  longitude: number;
};

export const SAFE_ZONES: SafeZone[] = [
  {
    id: 'lib-desk',
    name: 'Library Service Desk',
    hours: 'Open till 12am',
    closesAtHour: 24,
    staticWalkMin: 2,
    latitude: 42.274338476826536,
    longitude: -71.80596972872065,
  },
  {
    id: 'cc-info',
    name: 'Campus Center Info Desk',
    hours: 'Open till 10pm',
    closesAtHour: 22,
    staticWalkMin: 5,
    latitude: 42.27489580579748,
    longitude: -71.8075360771699,
  },
  {
    id: 'police',
    name: 'WPI Police HQ',
    hours: '24/7',
    closesAtHour: null,
    staticWalkMin: 8,
    latitude: 42.273639528929834,
    longitude: -71.80475324133197,
  },
];
