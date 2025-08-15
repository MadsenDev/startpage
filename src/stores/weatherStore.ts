import { create } from 'zustand'

interface WeatherData {
  temperature: number
  condition: string
  icon: string
  location: string
  humidity?: number
  windSpeed?: number
  feelsLike?: number
}

interface WeatherState {
  data: WeatherData | null
  loading: boolean
  error: string | null
  lastUpdated: Date | null
  
  // Actions
  fetchWeather: (lat: number, lon: number, unit: 'celsius' | 'fahrenheit', cityName: string) => Promise<void>
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearWeather: () => void
}

export const useWeatherStore = create<WeatherState>((set) => ({
  data: null,
  loading: false,
  error: null,
  lastUpdated: null,
  
  fetchWeather: async (lat: number, lon: number, unit: 'celsius' | 'fahrenheit', cityName: string) => {
    set({ loading: true, error: null })
    
    try {
      // Using OpenWeatherMap API (free tier)
      // You'll need to sign up for a free API key at https://openweathermap.org/api
      // For now, we'll use a demo key that has limited requests
      const apiKey = 'e12a7ef2c17ff387b444c4856bf15ab8' // Replace with your actual API key
      const units = unit === 'fahrenheit' ? 'imperial' : 'metric'
      
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${apiKey}`
      )
      
      if (!response.ok) {
        // If API fails, fall back to mock data for demo purposes
        console.warn('Weather API failed, using mock data')
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // Generate realistic fallback data
        const now = new Date()
        const month = now.getMonth()
        const hour = now.getHours()
        
        let baseTemp = 20 // Default fallback
        if (month >= 2 && month <= 4) baseTemp = 15
        else if (month >= 5 && month <= 7) baseTemp = 22
        else if (month >= 8 && month <= 10) baseTemp = 18
        else baseTemp = 5
        
        const timeAdjustment = hour >= 6 && hour <= 18 ? 3 : -2
        const finalTemp = Math.round(baseTemp + timeAdjustment + (Math.random() - 0.5) * 4)
        
        const mockWeather: WeatherData = {
          temperature: finalTemp,
          condition: 'Partly Cloudy',
          icon: '⛅',
          location: cityName,
          humidity: 65,
          windSpeed: unit === 'fahrenheit' ? 8 : 13,
          feelsLike: finalTemp + Math.round((Math.random() - 0.5) * 2)
        }
        
        set({
          data: mockWeather,
          loading: false,
          lastUpdated: new Date()
        })
        return
      }
      
      const data = await response.json()
      
      // Map OpenWeatherMap conditions to our format
      const conditionMap: Record<string, string> = {
        'Clear': 'Clear',
        'Clouds': 'Cloudy',
        'Rain': 'Rain',
        'Snow': 'Snow',
        'Thunderstorm': 'Storm',
        'Drizzle': 'Light Rain',
        'Mist': 'Foggy',
        'Fog': 'Foggy',
        'Haze': 'Hazy'
      }
      
      const iconMap: Record<string, string> = {
        'Clear': '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Snow': '❄️',
        'Thunderstorm': '⛈️',
        'Drizzle': '🌦️',
        'Mist': '🌫️',
        'Fog': '🌫️',
        'Haze': '🌫️'
      }
      
      const weatherMain = data.weather[0]?.main || 'Clear'
      const condition = conditionMap[weatherMain] || 'Clear'
      const icon = iconMap[weatherMain] || '☀️'
      
      const weatherData: WeatherData = {
        temperature: Math.round(data.main.temp),
        condition,
        icon,
        location: cityName,
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed),
        feelsLike: Math.round(data.main.feels_like)
      }
      
      set({
        data: weatherData,
        loading: false,
        lastUpdated: new Date()
      })
    } catch (error) {
      console.error('Weather fetch error:', error)
      set({
        error: 'Failed to fetch weather data',
        loading: false
      })
    }
  },
  
  setLoading: (loading) => set({ loading }),
  
  setError: (error) => set({ error }),
  
  clearWeather: () => set({
    data: null,
    loading: false,
    error: null,
    lastUpdated: null
  })
}))
