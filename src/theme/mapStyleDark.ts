/** Google Maps dark style (customMapStyle). Hex values are allowed here: this is theme code. */
export interface MapStyleRule {
  elementType?: string;
  featureType?: string;
  stylers: Record<string, string>[];
}

export const mapStyleDark: MapStyleRule[] = [
  { elementType: 'geometry', stylers: [{ color: '#1f2227' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#9aa1ab' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#16181c' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#2c2f35' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#9aa1ab' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1b2a26' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2c2f35' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1f2227' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9aa1ab' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0f1215' }] },
];

export function getMapStyle(isDark: boolean): MapStyleRule[] | undefined {
  return isDark ? mapStyleDark : undefined;
}
