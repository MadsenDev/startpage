interface Location {
  lat: number
  lon: number
  city: string
  country: string
}

export class GeolocationService {
  static async getCurrentLocation(): Promise<Location> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          
          try {
            // Reverse geocoding to get city and country
            const location = await this.reverseGeocode(latitude, longitude)
            resolve(location)
          } catch (error) {
            // Fallback to coordinates only
            resolve({
              lat: latitude,
              lon: longitude,
              city: 'Unknown',
              country: 'Unknown'
            })
          }
        },
        (error) => {
          reject(new Error(`Geolocation error: ${error.message}`))
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      )
    })
  }

  static async reverseGeocode(lat: number, lon: number): Promise<Location> {
    try {
      // Using OpenStreetMap Nominatim API (free, no API key required)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`
      )
      
      if (!response.ok) {
        throw new Error('Failed to fetch location data')
      }
      
      const data = await response.json()
      
      // Extract city name from various possible fields
      const city = data.address?.city || 
                   data.address?.town || 
                   data.address?.village || 
                   data.address?.municipality ||
                   data.address?.county ||
                   data.address?.state ||
                   data.display_name?.split(',')[0] || 
                   'Unknown'
      
      // Extract country name
      const country = data.address?.country || 'Unknown'
      
      return {
        lat,
        lon,
        city: city.trim(),
        country: country.trim()
      }
    } catch (error) {
      // Fallback to coordinates only
      return {
        lat,
        lon,
        city: 'Unknown',
        country: 'Unknown'
      }
    }
  }

  static async searchLocation(query: string): Promise<Location[]> {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
      )
      
      if (!response.ok) {
        throw new Error('Failed to search location')
      }
      
      const data = await response.json()
      
      return data.map((item: any) => {
        // Extract city name from various possible fields
        const city = item.address?.city || 
                     item.address?.town || 
                     item.address?.village || 
                     item.address?.municipality ||
                     item.address?.county ||
                     item.address?.state ||
                     item.display_name?.split(',')[0] || 
                     'Unknown'
        
        // Extract country name
        const country = item.address?.country || 'Unknown'
        
        return {
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
          city: city.trim(),
          country: country.trim()
        }
      })
    } catch (error) {
      console.error('Location search error:', error)
      return []
    }
  }
}
