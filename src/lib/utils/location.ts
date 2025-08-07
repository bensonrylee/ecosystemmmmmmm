export interface Coordinates {
  latitude: number
  longitude: number
}

export interface LocationResult {
  coords: Coordinates
  city?: string
  province?: string
  country?: string
}

export function calculateDistance(
  coord1: Coordinates,
  coord2: Coordinates
): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = toRad(coord2.latitude - coord1.latitude)
  const dLon = toRad(coord2.longitude - coord1.longitude)
  const lat1 = toRad(coord1.latitude)
  const lat2 = toRad(coord2.latitude)

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  
  return R * c // Distance in kilometers
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180)
}

export async function getCurrentLocation(): Promise<LocationResult> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords: Coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }
        
        // Optionally get city name from coordinates using reverse geocoding
        // For now, we'll just return the coordinates
        resolve({ coords })
      },
      (error) => {
        reject(error)
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    )
  })
}

export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`
  }
  return `${distanceKm.toFixed(1)}km`
}

// Mock coordinates for major cities (for demo purposes)
export const CITY_COORDINATES: Record<string, Coordinates> = {
  'Toronto': { latitude: 43.6532, longitude: -79.3832 },
  'Montreal': { latitude: 45.5017, longitude: -73.5673 },
  'Vancouver': { latitude: 49.2827, longitude: -123.1207 },
  'Calgary': { latitude: 51.0447, longitude: -114.0719 },
  'Edmonton': { latitude: 53.5461, longitude: -113.4938 },
  'Ottawa': { latitude: 45.4215, longitude: -75.6972 },
  'Winnipeg': { latitude: 49.8951, longitude: -97.1384 },
  'Quebec City': { latitude: 46.8139, longitude: -71.2080 },
  'Halifax': { latitude: 44.6488, longitude: -63.5752 },
  'Regina': { latitude: 50.4452, longitude: -104.6189 }
}

export function getCityCoordinates(city: string): Coordinates | null {
  return CITY_COORDINATES[city] || null
}

export function sortByDistance<T extends { location?: { city?: string } }>(
  items: T[],
  userLocation: Coordinates
): T[] {
  return items.sort((a, b) => {
    const aCoords = a.location?.city ? getCityCoordinates(a.location.city) : null
    const bCoords = b.location?.city ? getCityCoordinates(b.location.city) : null
    
    if (!aCoords && !bCoords) return 0
    if (!aCoords) return 1
    if (!bCoords) return -1
    
    const aDistance = calculateDistance(userLocation, aCoords)
    const bDistance = calculateDistance(userLocation, bCoords)
    
    return aDistance - bDistance
  })
}

export function filterByRadius<T extends { location?: { city?: string } }>(
  items: T[],
  userLocation: Coordinates,
  radiusKm: number
): T[] {
  return items.filter(item => {
    const coords = item.location?.city ? getCityCoordinates(item.location.city) : null
    if (!coords) return false
    
    const distance = calculateDistance(userLocation, coords)
    return distance <= radiusKm
  })
}