// Manual location fallback for when geolocation is denied or unavailable.
// `key` maps to a translated city name at location.cities.<key> in the locale files.
export const LOCATION_PRESETS = [
  { key: 'colombo', lat: 6.9271, lng: 79.8612 },
  { key: 'jaffna', lat: 9.6615, lng: 80.0255 },
  { key: 'kandy', lat: 7.2906, lng: 80.6337 },
  { key: 'galle', lat: 6.0535, lng: 80.221 },
  { key: 'negombo', lat: 7.2083, lng: 79.8358 },
  { key: 'batticaloa', lat: 7.7102, lng: 81.6924 },
]
