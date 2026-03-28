import React, { useState, useEffect, useRef } from 'react'
import './Weather.css'

const Weather = () => {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [filteredCities, setFilteredCities] = useState([])
  const [forecastIndex, setForecastIndex] = useState(0)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1)
  const [canScrollSuggestions, setCanScrollSuggestions] = useState({ top: false, bottom: false })
  const forecastContainerRef = useRef(null)
  const suggestionsRef = useRef(null)

  // Load user's last known location on mount
  useEffect(() => {
    const userLastLocation = localStorage.getItem('userLastKnownLocation')
    console.log('App loading - userLastLocation from storage:', userLastLocation)
    
    if (userLastLocation) {
      console.log('Setting city to last known location:', userLastLocation)
      setCity(userLastLocation)
      fetchWeather(userLastLocation)
    } else {
      console.log('No user location found, trying to get current location')
      // If no user location, try to get current location
      getCurrentLocation()
    }
  }, [])

  // Save user's actual location when detected
  useEffect(() => {
    if (weather && weather.name && city === 'Current Location') {
      // Get the actual city name from coordinates
      const cityName = weather.name
      console.log('Weather detected, updating city from "Current Location" to:', cityName)
      localStorage.setItem('userLastKnownLocation', cityName)
      // Update the city display to show the actual city name
      setCity(cityName)
    }
  }, [weather, city])

  // Monitor city state changes
  useEffect(() => {
    console.log('City state changed to:', city)
  }, [city])

  // Handle suggestions scroll
  const handleSuggestionsScroll = () => {
    if (!suggestionsRef.current) return
    
    const container = suggestionsRef.current
    const scrollTop = container.scrollTop
    const scrollHeight = container.scrollHeight
    const clientHeight = container.clientHeight
    
    setCanScrollSuggestions({
      top: scrollTop > 0,
      bottom: scrollTop < scrollHeight - clientHeight - 1
    })
  }

  // Keyboard navigation for suggestions
  const handleKeyDown = (e) => {
    if (!showSuggestions || filteredCities.length === 0) return
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        const nextIndex = Math.min(selectedSuggestionIndex + 1, filteredCities.length - 1)
        setSelectedSuggestionIndex(nextIndex)
        scrollToSuggestion(nextIndex)
        break
      case 'ArrowUp':
        e.preventDefault()
        const prevIndex = Math.max(selectedSuggestionIndex - 1, -1)
        setSelectedSuggestionIndex(prevIndex)
        scrollToSuggestion(prevIndex)
        break
      case 'Enter':
        e.preventDefault()
        if (selectedSuggestionIndex >= 0 && filteredCities[selectedSuggestionIndex]) {
          handleCitySelect(filteredCities[selectedSuggestionIndex])
        }
        break
      case 'Escape':
        setShowSuggestions(false)
        setSelectedSuggestionIndex(-1)
        break
    }
  }

  // Scroll to specific suggestion
  const scrollToSuggestion = (index) => {
    if (!suggestionsRef.current || index < 0) return
    
    const container = suggestionsRef.current
    const items = container.children
    const targetItem = items[index]
    
    if (targetItem) {
      const containerHeight = container.clientHeight
      const itemTop = targetItem.offsetTop
      const itemHeight = targetItem.offsetHeight
      
      const scrollPosition = itemTop - (containerHeight / 2) + (itemHeight / 2)
      container.scrollTo({
        top: scrollPosition,
        behavior: 'smooth'
      })
    }
  }

  // Forecast sliding functions
  const scrollForecast = (direction) => {
    if (!forecastContainerRef.current) return
    
    const container = forecastContainerRef.current
    const scrollAmount = 200 // pixels to scroll
    
    try {
      if (direction === 'left') {
        container.scrollBy({ left: -scrollAmount, behavior: 'smooth' })
      } else {
        container.scrollBy({ left: scrollAmount, behavior: 'smooth' })
      }
    } catch (error) {
      console.error('Scroll error:', error)
    }
  }

  const scrollToForecastItem = (index) => {
    if (!forecastContainerRef.current || !forecast[index]) return
    
    try {
      const container = forecastContainerRef.current
      const items = container.children
      const targetItem = items[index]
      
      if (targetItem) {
        const scrollLeft = targetItem.offsetLeft - (container.offsetWidth / 2) + (targetItem.offsetWidth / 2)
        container.scrollTo({ left: scrollLeft, behavior: 'smooth' })
        setForecastIndex(index)
      }
    } catch (error) {
      console.error('Scroll to item error:', error)
    }
  }

  const handleForecastScroll = () => {
    if (!forecastContainerRef.current) return
    
    try {
      const container = forecastContainerRef.current
      const hasLeftContent = container.scrollLeft > 0
      const hasRightContent = container.scrollLeft < container.scrollWidth - container.clientWidth
      
      setCanScrollLeft(hasLeftContent)
      setCanScrollRight(hasRightContent)
      
      // Update active index based on scroll position
      const items = container.children
      const containerCenter = container.scrollLeft + container.offsetWidth / 2
      
      let closestIndex = 0
      let closestDistance = Infinity
      
      Array.from(items).forEach((item, index) => {
        const itemCenter = item.offsetLeft + item.offsetWidth / 2
        const distance = Math.abs(itemCenter - containerCenter)
        
        if (distance < closestDistance) {
          closestDistance = distance
          closestIndex = index
        }
      })
      
      setForecastIndex(closestIndex)
    } catch (error) {
      console.error('Scroll handle error:', error)
    }
  }

  // Popular cities for recommendations with state and country info
  const popularCities = [
    // Major Indian Cities (Top Priority)
    { name: 'Mumbai', state: 'Maharashtra', country: 'India' },
    { name: 'Delhi', state: '', country: 'India' },
    { name: 'Bangalore', state: 'Karnataka', country: 'India' },
    { name: 'Kolkata', state: 'West Bengal', country: 'India' },
    { name: 'Chennai', state: 'Tamil Nadu', country: 'India' },
    { name: 'Hyderabad', state: 'Telangana', country: 'India' },
    { name: 'Pune', state: 'Maharashtra', country: 'India' },
    { name: 'Ahmedabad', state: 'Gujarat', country: 'India' },
    { name: 'Jaipur', state: 'Rajasthan', country: 'India' },
    { name: 'Lucknow', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Kanpur', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Nagpur', state: 'Maharashtra', country: 'India' },
    { name: 'Indore', state: 'Madhya Pradesh', country: 'India' },
    { name: 'Thane', state: 'Maharashtra', country: 'India' },
    { name: 'Bhopal', state: 'Madhya Pradesh', country: 'India' },
    { name: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India' },
    { name: 'Pimpri-Chinchwad', state: 'Maharashtra', country: 'India' },
    { name: 'Patna', state: 'Bihar', country: 'India' },
    { name: 'Vadodara', state: 'Gujarat', country: 'India' },
    { name: 'Ghaziabad', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Ludhiana', state: 'Punjab', country: 'India' },
    { name: 'Agra', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Nashik', state: 'Maharashtra', country: 'India' },
    { name: 'Faridabad', state: 'Haryana', country: 'India' },
    { name: 'Meerut', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Rajkot', state: 'Gujarat', country: 'India' },
    { name: 'Kalyan-Dombivali', state: 'Maharashtra', country: 'India' },
    { name: 'Vasai-Virar', state: 'Maharashtra', country: 'India' },
    { name: 'Varanasi', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Srinagar', state: 'Jammu & Kashmir', country: 'India' },
    { name: 'Dhanbad', state: 'Jharkhand', country: 'India' },
    { name: 'Jodhpur', state: 'Rajasthan', country: 'India' },
    { name: 'Amritsar', state: 'Punjab', country: 'India' },
    { name: 'Raipur', state: 'Chhattisgarh', country: 'India' },
    { name: 'Allahabad', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Coimbatore', state: 'Tamil Nadu', country: 'India' },
    { name: 'Jabalpur', state: 'Madhya Pradesh', country: 'India' },
    { name: 'Gwalior', state: 'Madhya Pradesh', country: 'India' },
    { name: 'Vijayawada', state: 'Andhra Pradesh', country: 'India' },
    { name: 'Madurai', state: 'Tamil Nadu', country: 'India' },
    { name: 'Guwahati', state: 'Assam', country: 'India' },
    { name: 'Chandigarh', state: 'Punjab', country: 'India' },
    { name: 'Hubli-Dharwad', state: 'Karnataka', country: 'India' },
    { name: 'Mysore', state: 'Karnataka', country: 'India' },
    { name: 'Tiruchirappalli', state: 'Tamil Nadu', country: 'India' },
    { name: 'Bareilly', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Gurgaon', state: 'Haryana', country: 'India' },
    { name: 'Aligarh', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Moradabad', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Jammu', state: 'Jammu & Kashmir', country: 'India' },
    { name: 'Bhilai', state: 'Chhattisgarh', country: 'India' },
    { name: 'Cochin', state: 'Kerala', country: 'India' },
    { name: 'Kota', state: 'Rajasthan', country: 'India' },
    { name: 'Kozhikode', state: 'Kerala', country: 'India' },
    { name: 'Bhubaneswar', state: 'Odisha', country: 'India' },
    { name: 'Shillong', state: 'Meghalaya', country: 'India' },
    { name: 'Gorakhpur', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Siliguri', state: 'West Bengal', country: 'India' },
    { name: 'Aizawl', state: 'Mizoram', country: 'India' },
    { name: 'Ajmer', state: 'Rajasthan', country: 'India' },
    { name: 'Ranchi', state: 'Jharkhand', country: 'India' },
    { name: 'Bikaner', state: 'Rajasthan', country: 'India' },
    { name: 'Agartala', state: 'Tripura', country: 'India' },
    { name: 'Dehradun', state: 'Uttarakhand', country: 'India' },
    { name: 'Gulbarga', state: 'Karnataka', country: 'India' },
    { name: 'Udaipur', state: 'Rajasthan', country: 'India' },
    { name: 'Bellary', state: 'Karnataka', country: 'India' },
    { name: 'Sangli', state: 'Maharashtra', country: 'India' },
    { name: 'Mangalore', state: 'Karnataka', country: 'India' },
    { name: 'Tirupati', state: 'Andhra Pradesh', country: 'India' },
    { name: 'Guntur', state: 'Andhra Pradesh', country: 'India' },
    { name: 'Bhiwandi', state: 'Maharashtra', country: 'India' },
    { name: 'Saharanpur', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Warangal', state: 'Telangana', country: 'India' },
    { name: 'Kolhapur', state: 'Maharashtra', country: 'India' },
    { name: 'Ujjain', state: 'Madhya Pradesh', country: 'India' },
    { name: 'Kochi', state: 'Kerala', country: 'India' },
    { name: 'Rajahmundry', state: 'Andhra Pradesh', country: 'India' },
    { name: 'Kollam', state: 'Kerala', country: 'India' },
    { name: 'Kurnool', state: 'Andhra Pradesh', country: 'India' },
    { name: 'Thrissur', state: 'Kerala', country: 'India' },
    { name: 'Mathura', state: 'Uttar Pradesh', country: 'India' },
    { name: 'Jamshedpur', state: 'Jharkhand', country: 'India' },
    
    // Uttarakhand Major Cities
    { name: 'Dehradun', state: 'Uttarakhand', country: 'India' },
    { name: 'Haridwar', state: 'Uttarakhand', country: 'India' },
    { name: 'Roorkee', state: 'Uttarakhand', country: 'India' },
    { name: 'Haldwani', state: 'Uttarakhand', country: 'India' },
    { name: 'Rishikesh', state: 'Uttarakhand', country: 'India' },
    { name: 'Kashipur', state: 'Uttarakhand', country: 'India' },
    { name: 'Rudrapur', state: 'Uttarakhand', country: 'India' },
    { name: 'Kotdwar', state: 'Uttarakhand', country: 'India' },
    { name: 'Jaspur', state: 'Uttarakhand', country: 'India' },
    { name: 'Pithoragarh', state: 'Uttarakhand', country: 'India' },
    { name: 'Uttarkashi', state: 'Uttarakhand', country: 'India' },
    { name: 'Champawat', state: 'Uttarakhand', country: 'India' },
    { name: 'Bageshwar', state: 'Uttarakhand', country: 'India' },
    { name: 'Tehri Garhwal', state: 'Uttarakhand', country: 'India' },
    { name: 'Pauri Garhwal', state: 'Uttarakhand', country: 'India' },
    { name: 'Champawat', state: 'Uttarakhand', country: 'India' },
    { name: 'Almora', state: 'Uttarakhand', country: 'India' },
    { name: 'Nainital', state: 'Uttarakhand', country: 'India' },
    { name: 'Mussoorie', state: 'Uttarakhand', country: 'India' },
    { name: 'Lansdowne', state: 'Uttarakhand', country: 'India' },
    { name: 'Kausani', state: 'Uttarakhand', country: 'India' },
    { name: 'Bhimtal', state: 'Uttarakhand', country: 'India' },
    { name: 'Ranikhet', state: 'Uttarakhand', country: 'India' },
    { name: 'Mukteshwar', state: 'Uttarakhand', country: 'India' },
    { name: 'Dhanaulti', state: 'Uttarakhand', country: 'India' },
    { name: 'Chakrata', state: 'Uttarakhand', country: 'India' },
    { name: 'Khatima', state: 'Uttarakhand', country: 'India' },
    { name: 'Sitarganj', state: 'Uttarakhand', country: 'India' },
    { name: 'Lalkuan', state: 'Uttarakhand', country: 'India' },
    { name: 'Rudraprayag', state: 'Uttarakhand', country: 'India' },
    { name: 'Karnaprayag', state: 'Uttarakhand', country: 'India' },
    { name: 'Yamunotri', state: 'Uttarakhand', country: 'India' },
    { name: 'Gangotri', state: 'Uttarakhand', country: 'India' },
    { name: 'Kedarnath', state: 'Uttarakhand', country: 'India' },
    { name: 'Badrinath', state: 'Uttarakhand', country: 'India' },
    { name: 'Gopeshwar', state: 'Uttarakhand', country: 'India' },
    { name: 'Didihat', state: 'Uttarakhand', country: 'India' },
    { name: 'Berinag', state: 'Uttarakhand', country: 'India' },
    { name: 'Dugadda', state: 'Uttarakhand', country: 'India' },
    { name: 'Tanakpur', state: 'Uttarakhand', country: 'India' },
    { name: 'Vikasnagar', state: 'Uttarakhand', country: 'India' },
    { name: 'Sitarganj', state: 'Uttarakhand', country: 'India' },
    { name: 'Lansdowne', state: 'Uttarakhand', country: 'India' },
    { name: 'Kashipur', state: 'Uttarakhand', country: 'India' },
    
    // Jamshedpur Localities
    { name: 'Sonari', state: 'Jharkhand', country: 'India' },
    { name: 'Adityapur', state: 'Jharkhand', country: 'India' },
    { name: 'Kadma', state: 'Jharkhand', country: 'India' },
    { name: 'Bistupur', state: 'Jharkhand', country: 'India' },
    { name: 'Sidhgora', state: 'Jharkhand', country: 'India' },
    { name: 'Baridih', state: 'Jharkhand', country: 'India' },
    { name: 'Govindpur', state: 'Jharkhand', country: 'India' },
    { name: 'Telco', state: 'Jharkhand', country: 'India' },
    { name: 'Jugsalai', state: 'Jharkhand', country: 'India' },
    { name: 'Sundarnagar', state: 'Jharkhand', country: 'India' },
    { name: 'Jkadugoda', state: 'Jharkhand', country: 'India' },
    { name: 'Jadugoda', state: 'Jharkhand', country: 'India' },
    
    // Major International Cities
    { name: 'London', state: '', country: 'UK' },
    { name: 'New York', state: 'NY', country: 'USA' },
    { name: 'Tokyo', state: '', country: 'Japan' },
    { name: 'Paris', state: '', country: 'France' },
    { name: 'Shanghai', state: '', country: 'China' },
    { name: 'Beijing', state: '', country: 'China' },
    { name: 'São Paulo', state: '', country: 'Brazil' },
    { name: 'Mexico City', state: '', country: 'Mexico' },
    { name: 'Cairo', state: '', country: 'Egypt' },
    { name: 'Moscow', state: '', country: 'Russia' },
    { name: 'Istanbul', state: '', country: 'Turkey' },
    { name: 'Lagos', state: '', country: 'Nigeria' },
    { name: 'Buenos Aires', state: '', country: 'Argentina' },
    { name: 'Karachi', state: 'Sindh', country: 'Pakistan' },
    { name: 'Dhaka', state: '', country: 'Bangladesh' },
    { name: 'Manila', state: '', country: 'Philippines' },
    { name: 'Osaka', state: '', country: 'Japan' },
    { name: 'Bangkok', state: '', country: 'Thailand' },
    { name: 'Jakarta', state: '', country: 'Indonesia' },
    { name: 'Seoul', state: '', country: 'South Korea' },
    { name: 'Guangzhou', state: '', country: 'China' },
    // Major US Cities
    { name: 'Los Angeles', state: 'CA', country: 'USA' },
    { name: 'Chicago', state: 'IL', country: 'USA' },
    { name: 'Houston', state: 'TX', country: 'USA' },
    { name: 'Phoenix', state: 'AZ', country: 'USA' },
    { name: 'Philadelphia', state: 'PA', country: 'USA' },
    { name: 'San Antonio', state: 'TX', country: 'USA' },
    { name: 'San Diego', state: 'CA', country: 'USA' },
    { name: 'Dallas', state: 'TX', country: 'USA' },
    { name: 'San Jose', state: 'CA', country: 'USA' },
    { name: 'Austin', state: 'TX', country: 'USA' },
    { name: 'Jacksonville', state: 'FL', country: 'USA' },
    { name: 'Fort Worth', state: 'TX', country: 'USA' },
    { name: 'Columbus', state: 'OH', country: 'USA' },
    { name: 'Charlotte', state: 'NC', country: 'USA' },
    { name: 'San Francisco', state: 'CA', country: 'USA' },
    { name: 'Indianapolis', state: 'IN', country: 'USA' },
    { name: 'Seattle', state: 'WA', country: 'USA' },
    { name: 'Denver', state: 'CO', country: 'USA' },
    { name: 'Washington', state: 'DC', country: 'USA' },
    { name: 'Boston', state: 'MA', country: 'USA' },
    { name: 'El Paso', state: 'TX', country: 'USA' },
    { name: 'Nashville', state: 'TN', country: 'USA' },
    { name: 'Detroit', state: 'MI', country: 'USA' },
    { name: 'Oklahoma City', state: 'OK', country: 'USA' },
    { name: 'Portland', state: 'OR', country: 'USA' },
    { name: 'Las Vegas', state: 'NV', country: 'USA' },
    { name: 'Memphis', state: 'TN', country: 'USA' },
    { name: 'Louisville', state: 'KY', country: 'USA' },
    { name: 'Milwaukee', state: 'WI', country: 'USA' },
    { name: 'Baltimore', state: 'MD', country: 'USA' },
    { name: 'Albuquerque', state: 'NM', country: 'USA' },
    { name: 'Tucson', state: 'AZ', country: 'USA' },
    { name: 'Fresno', state: 'CA', country: 'USA' },
    { name: 'Sacramento', state: 'CA', country: 'USA' },
    { name: 'Kansas City', state: 'MO', country: 'USA' },
    { name: 'Mesa', state: 'AZ', country: 'USA' },
    { name: 'Atlanta', state: 'GA', country: 'USA' },
    { name: 'Omaha', state: 'NE', country: 'USA' },
    { name: 'Colorado Springs', state: 'CO', country: 'USA' },
    { name: 'Raleigh', state: 'NC', country: 'USA' },
    { name: 'Long Beach', state: 'CA', country: 'USA' },
    { name: 'Virginia Beach', state: 'VA', country: 'USA' },
    { name: 'Miami', state: 'FL', country: 'USA' },
    { name: 'Oakland', state: 'CA', country: 'USA' },
    { name: 'Minneapolis', state: 'MN', country: 'USA' },
    { name: 'Tampa', state: 'FL', country: 'USA' },
    { name: 'Tulsa', state: 'OK', country: 'USA' },
    { name: 'Arlington', state: 'TX', country: 'USA' },
    { name: 'New Orleans', state: 'LA', country: 'USA' },
    { name: 'Wichita', state: 'KS', country: 'USA' },
    { name: 'Cleveland', state: 'OH', country: 'USA' },
    { name: 'Bakersfield', state: 'CA', country: 'USA' }
  ]

  // OpenWeatherMap API - Get your FREE API key from https://openweathermap.org/api
  // 1. Sign up for a free account at https://openweathermap.org/api
  // 2. Go to API keys section in your dashboard
  // 3. Copy your API key and replace the one below
  const API_KEY = 'b1b15e88fa797225412429c1c50c122a1' // Replace with your own API key
  const API_URL = 'https://api.openweathermap.org/data/2.5/weather'
  const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast'

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefresh && weather) {
      const interval = setInterval(() => {
        fetchWeather(city)
        setCurrentTime(new Date())
      }, 60000) // Refresh every minute
      return () => clearInterval(interval)
    }
  }, [autoRefresh, weather, city])

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Get user's current location
  const getCurrentLocation = (fallbackToLast = true) => {
    console.log('getCurrentLocation called, fallbackToLast:', fallbackToLast)
    
    if (navigator.geolocation) {
      setLoading(true)
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          console.log('GPS position obtained:', { latitude, longitude })
          
          try {
            const response = await fetch(
              `${API_URL}?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
            )
            const data = await response.json()
            console.log('Weather data from GPS:', data)
            
            setWeather(data)
            // Get the actual city name from coordinates and set it in search bar
            const cityName = data.name
            console.log('Setting city to GPS detected city:', cityName)
            setCity(cityName)
            // Save current location as user's last known location
            localStorage.setItem('userLastKnownLocation', cityName)
          } catch (err) {
            console.error('Location weather fetch error:', err)
            if (fallbackToLast) {
              fallbackToUserLastLocation()
            } else {
              setError('Failed to get location weather')
            }
          } finally {
            setLoading(false)
          }
        },
        (err) => {
          console.error('Geolocation error:', err)
          if (fallbackToLast) {
            fallbackToUserLastLocation()
          } else {
            setError('Location access denied')
          }
          setLoading(false)
        }
      )
    } else {
      console.log('Geolocation not supported')
      if (fallbackToLast) {
        fallbackToUserLastLocation()
      } else {
        setError('Geolocation not supported')
      }
    }
  }

  // Fallback to user's last known location
  const fallbackToUserLastLocation = () => {
    const userLastLocation = localStorage.getItem('userLastKnownLocation')
    console.log('fallbackToUserLastLocation called, userLastLocation:', userLastLocation)
    
    if (userLastLocation) {
      console.log('Setting city to fallback location:', userLastLocation)
      setCity(userLastLocation)
      fetchWeather(userLastLocation)
    } else {
      console.log('No user location found, using default London')
      // If no user location, show a default city
      setCity('London')
      fetchWeather('London')
    }
  }

  const fetchWeather = async (cityName) => {
    if (!cityName.trim()) {
      setError('Please enter a city name')
      return
    }

    setLoading(true)
    setError('')
    setShowSuggestions(false)

    try {
      // First, try to get weather for the exact locality
      let response = await fetch(
        `${API_URL}?q=${cityName}&appid=${API_KEY}&units=metric`
      )
      let data = await response.json()
      let searchCity = cityName
      let displayCity = cityName

      // If the exact locality is not found, try with state and country
      if (!response.ok) {
        // Try to find the city in our popular cities array to get state info
        const cityInfo = popularCities.find(city => 
          city.name.toLowerCase() === cityName.toLowerCase()
        )
        
        if (cityInfo) {
          // Try with state name
          const searchWithState = `${cityName}, ${cityInfo.state}`
          response = await fetch(
            `${API_URL}?q=${searchWithState}&appid=${API_KEY}&units=metric`
          )
          data = await response.json()
          
          if (response.ok) {
            searchCity = searchWithState
            displayCity = cityName
          }
        }
      }

      // If still not found, try with country
      if (!response.ok) {
        const searchWithCountry = `${cityName}, India`
        response = await fetch(
          `${API_URL}?q=${searchWithCountry}&appid=${API_KEY}&units=metric`
        )
        data = await response.json()
        
        if (response.ok) {
          searchCity = searchWithCountry
          displayCity = cityName
        }
      }

      // If still not found, use the locality mapping as last resort
      if (!response.ok) {
        const localityMappings = {
          // Jamshedpur localities - try more specific approaches first
          'Sonari': 'Sonari, Jamshedpur, IN',
          'Adityapur': 'Adityapur, Jamshedpur, IN',
          'Kadma': 'Kadma, Jamshedpur, IN',
          'Bistupur': 'Bistupur, Jamshedpur, IN',
          'Sidhgora': 'Sidhgora, Jamshedpur, IN',
          'Baridih': 'Baridih, Jamshedpur, IN',
          'Govindpur': 'Govindpur, Jamshedpur, IN',
          'Telco': 'Telco, Jamshedpur, IN',
          'Jugsalai': 'Jugsalai, Jamshedpur, IN',
          'Sundarnagar': 'Sundarnagar, Jamshedpur, IN',
          'Jadugoda': 'Jadugoda, Jamshedpur, IN',
          
          // Other major localities - try with more specific info
          'Bandra': 'Bandra, Mumbai, IN',
          'Andheri': 'Andheri, Mumbai, IN',
          'Dadar': 'Dadar, Mumbai, IN',
          'Juhu': 'Juhu, Mumbai, IN',
          'Goregaon': 'Goregaon, Mumbai, IN',
          'Powai': 'Powai, Mumbai, IN',
          'Kurla': 'Kurla, Mumbai, IN',
          'Ghatkopar': 'Ghatkopar, Mumbai, IN',
          'Chembur': 'Chembur, Mumbai, IN',
          'Vikhroli': 'Vikhroli, Mumbai, IN',
          'Bhandup': 'Bhandup, Mumbai, IN',
          'Mulund': 'Mulund, Mumbai, IN',
          'Nahur': 'Nahur, Mumbai, IN',
          'Bhiwandi': 'Bhiwandi, IN',
          'Thane': 'Thane, IN',
          'Kalyan': 'Kalyan, IN',
          'Dombivali': 'Dombivali, IN',
          
          // Delhi localities
          'Connaught Place': 'Connaught Place, New Delhi, IN',
          'CP': 'Connaught Place, New Delhi, IN',
          'Lajpat Nagar': 'Lajpat Nagar, New Delhi, IN',
          'South Extension': 'South Extension, New Delhi, IN',
          'Karol Bagh': 'Karol Bagh, New Delhi, IN',
          'Rajouri Garden': 'Rajouri Garden, New Delhi, IN',
          'Janakpuri': 'Janakpuri, New Delhi, IN',
          'Dwarka': 'Dwarka, New Delhi, IN',
          'Rohini': 'Rohini, New Delhi, IN',
          'Pitampura': 'Pitampura, New Delhi, IN',
          'Laxmi Nagar': 'Laxmi Nagar, New Delhi, IN',
          'Mayur Vihar': 'Mayur Vihar, New Delhi, IN',
          'Patparganj': 'Patparganj, New Delhi, IN',
          'Anand Vihar': 'Anand Vihar, New Delhi, IN',
          'Shahdara': 'Shahdara, New Delhi, IN',
          'Seelampur': 'Seelampur, New Delhi, IN',
          'Yamuna Vihar': 'Yamuna Vihar, New Delhi, IN',
          'Welcome': 'Welcome, New Delhi, IN',
          
          // Bangalore localities
          'Indiranagar': 'Indiranagar, Bangalore, IN',
          'Koramangala': 'Koramangala, Bangalore, IN',
          'HSR Layout': 'HSR Layout, Bangalore, IN',
          'BTM Layout': 'BTM Layout, Bangalore, IN',
          'Jayanagar': 'Jayanagar, Bangalore, IN',
          'Basavanagudi': 'Basavanagudi, Bangalore, IN',
          'Malleswaram': 'Malleswaram, Bangalore, IN',
          'Rajajinagar': 'Rajajinagar, Bangalore, IN',
          'Vijayanagar': 'Vijayanagar, Bangalore, IN',
          'Yeshwanthpur': 'Yeshwanthpur, Bangalore, IN',
          'Whitefield': 'Whitefield, Bangalore, IN',
          'Electronic City': 'Electronic City, Bangalore, IN',
          'Marathahalli': 'Marathahalli, Bangalore, IN',
          'Bellandur': 'Bellandur, Bangalore, IN',
          'Sarjapur': 'Sarjapur, Bangalore, IN',
          'Hoskote': 'Hoskote, Bangalore, IN',
          
          // Kolkata localities
          'Salt Lake': 'Salt Lake, Kolkata, IN',
          'Sector 5': 'Sector 5, Kolkata, IN',
          'New Town': 'New Town, Kolkata, IN',
          'Rajarhat': 'Rajarhat, Kolkata, IN',
          'Garia': 'Garia, Kolkata, IN',
          'Tollygunge': 'Tollygunge, Kolkata, IN',
          'Behala': 'Behala, Kolkata, IN',
          'Jadavpur': 'Jadavpur, Kolkata, IN',
          'Dum Dum': 'Dum Dum, Kolkata, IN',
          'Lake Town': 'Lake Town, Kolkata, IN',
          'Baguiati': 'Baguiati, Kolkata, IN',
          'Kestopur': 'Kestopur, Kolkata, IN',
          'New Alipore': 'New Alipore, Kolkata, IN',
          'Alipore': 'Alipore, Kolkata, IN',
          'Bhowanipore': 'Bhowanipore, Kolkata, IN',
          'Park Street': 'Park Street, Kolkata, IN',
          'Esplanade': 'Esplanade, Kolkata, IN',
          
          // Chennai localities
          'T Nagar': 'T Nagar, Chennai, IN',
          'Anna Nagar': 'Anna Nagar, Chennai, IN',
          'Adyar': 'Adyar, Chennai, IN',
          'Besant Nagar': 'Besant Nagar, Chennai, IN',
          'Mylapore': 'Mylapore, Chennai, IN',
          'Triplicane': 'Triplicane, Chennai, IN',
          'Royapettah': 'Royapettah, Chennai, IN',
          'Nungambakkam': 'Nungambakkam, Chennai, IN',
          'Kodambakkam': 'Kodambakkam, Chennai, IN',
          'Vadapalani': 'Vadapalani, Chennai, IN',
          'Ashok Nagar': 'Ashok Nagar, Chennai, IN',
          'Koyambedu': 'Koyambedu, Chennai, IN',
          'Poonamallee': 'Poonamallee, Chennai, IN',
          'Porur': 'Porur, Chennai, IN',
          'Medavakkam': 'Medavakkam, Chennai, IN',
          'Sholinganallur': 'Sholinganallur, Chennai, IN',
          'Perungudi': 'Perungudi, Chennai, IN',
          'Thoraipakkam': 'Thoraipakkam, Chennai, IN',
          
          // Hyderabad localities
          'Banjara Hills': 'Banjara Hills, Hyderabad, IN',
          'Jubilee Hills': 'Jubilee Hills, Hyderabad, IN',
          'Madhapur': 'Madhapur, Hyderabad, IN',
          'Gachibowli': 'Gachibowli, Hyderabad, IN',
          'Hitech City': 'Hitech City, Hyderabad, IN',
          'Kukatpally': 'Kukatpally, Hyderabad, IN',
          'L B Nagar': 'LB Nagar, Hyderabad, IN',
          'Dilsukhnagar': 'Dilsukhnagar, Hyderabad, IN',
          'Abids': 'Abids, Hyderabad, IN',
          'Secunderabad': 'Secunderabad, IN',
          'Tarnaka': 'Tarnaka, Hyderabad, IN',
          'Habsiguda': 'Habsiguda, Hyderabad, IN',
          'Uppal': 'Uppal, Hyderabad, IN',
          'Malkajgiri': 'Malkajgiri, Hyderabad, IN',
          'Alwal': 'Alwal, Hyderabad, IN',
          'Kompally': 'Kompally, Hyderabad, IN',
          
          // Pune localities
          'Koregaon Park': 'Koregaon Park, Pune, IN',
          'Kalyani Nagar': 'Kalyani Nagar, Pune, IN',
          'Viman Nagar': 'Viman Nagar, Pune, IN',
          'Magarpatta': 'Magarpatta, Pune, IN',
          'Hinjewadi': 'Hinjewadi, Pune, IN',
          'Wakad': 'Wakad, Pune, IN',
          'Pimple Saudagar': 'Pimple Saudagar, Pune, IN',
          'Pimple Nilakh': 'Pimple Nilakh, Pune, IN',
          'Aundh': 'Aundh, Pune, IN',
          'Balewadi': 'Balewadi, Pune, IN',
          'Baner': 'Baner, Pune, IN',
          'Shivaji Nagar': 'Shivaji Nagar, Pune, IN',
          'Camp': 'Camp, Pune, IN',
          'Deccan': 'Deccan, Pune, IN',
          'Swargate': 'Swargate, Pune, IN',
          'Kothrud': 'Kothrud, Pune, IN',
          'Karve Nagar': 'Karve Nagar, Pune, IN',
          'Warje': 'Warje, Pune, IN',
          'Sinhagad Road': 'Sinhagad Road, Pune, IN',
          
          // Ahmedabad localities
          'Navrangpura': 'Navrangpura, Ahmedabad, IN',
          'CG Road': 'CG Road, Ahmedabad, IN',
          'Ashram Road': 'Ashram Road, Ahmedabad, IN',
          'Maninagar': 'Maninagar, Ahmedabad, IN',
          'Bapunagar': 'Bapunagar, Ahmedabad, IN',
          'Vastrapur': 'Vastrapur, Ahmedabad, IN',
          'Satellite': 'Satellite, Ahmedabad, IN',
          'Gurukul': 'Gurukul, Ahmedabad, IN',
          'Naroda': 'Naroda, Ahmedabad, IN',
          'Odhav': 'Odhav, Ahmedabad, IN',
          'Gota': 'Gota, Ahmedabad, IN',
          'Thaltej': 'Thaltej, Ahmedabad, IN',
          'Bodakdev': 'Bodakdev, Ahmedabad, IN',
          'Prahlad Nagar': 'Prahlad Nagar, Ahmedabad, IN',
          'Shahibaug': 'Shahibaug, Ahmedabad, IN',
          'Paldi': 'Paldi, Ahmedabad, IN',
          'Ellisbridge': 'Ellisbridge, Ahmedabad, IN',
          'Ambawadi': 'Ambawadi, Ahmedabad, IN',
          'Gandhinagar': 'Gandhinagar, IN',
          
          // Jaipur localities
          'C Scheme': 'C Scheme, Jaipur, IN',
          'MI Road': 'MI Road, Jaipur, IN',
          'Tonk Road': 'Tonk Road, Jaipur, IN',
          'Ajmer Road': 'Ajmer Road, Jaipur, IN',
          'Vaishali Nagar': 'Vaishali Nagar, Jaipur, IN',
          'Mansarovar': 'Mansarovar, Jaipur, IN',
          'Malviya Nagar': 'Malviya Nagar, Jaipur, IN',
          'Jagatpura': 'Jagatpura, Jaipur, IN',
          'Sanganer': 'Sanganer, Jaipur, IN',
          'Bapu Nagar': 'Bapu Nagar, Jaipur, IN',
          'Raja Park': 'Raja Park, Jaipur, IN',
          'Shyam Nagar': 'Shyam Nagar, Jaipur, IN',
          'Vidhyadhar Nagar': 'Vidhyadhar Nagar, Jaipur, IN',
          'Jhotwara': 'Jhotwara, Jaipur, IN',
          'Bani Park': 'Bani Park, Jaipur, IN',
          'Civil Lines': 'Civil Lines, Jaipur, IN',
          
          // Lucknow localities
          'Hazratganj': 'Hazratganj, Lucknow, IN',
          'Gomti Nagar': 'Gomti Nagar, Lucknow, IN',
          'Alambagh': 'Alambagh, Lucknow, IN',
          'Indira Nagar': 'Indira Nagar, Lucknow, IN',
          'Mahanagar': 'Mahanagar, Lucknow, IN',
          'Aliganj': 'Aliganj, Lucknow, IN',
          'Jankipuram': 'Jankipuram, Lucknow, IN',
          'Vibhuti Khand': 'Vibhuti Khand, Lucknow, IN',
          'Gomti Nagar Extension': 'Gomti Nagar Extension, Lucknow, IN',
          'Vikas Nagar': 'Vikas Nagar, Lucknow, IN',
          'Chinhat': 'Chinhat, Lucknow, IN',
          'Mahanagar Extension': 'Mahanagar Extension, Lucknow, IN',
          'Aashiana': 'Aashiana, Lucknow, IN',
          'Telibagh': 'Telibagh, Lucknow, IN',
          'Rajajipuram': 'Rajajipuram, Lucknow, IN',
          'Aminabad': 'Aminabad, Lucknow, IN',
          'Naka Hindola': 'Naka Hindola, Lucknow, IN',
          'Charbagh': 'Charbagh, Lucknow, IN'
        }

        const mappedCity = localityMappings[cityName]
        if (mappedCity) {
          response = await fetch(
            `${API_URL}?q=${mappedCity}&appid=${API_KEY}&units=metric`
          )
          data = await response.json()
          
          if (response.ok) {
            searchCity = mappedCity
            displayCity = cityName
          }
        }
      }

      // If all attempts fail, show error
      if (!response.ok) {
        setError(data.message || 'Location not found. Please try a different location.')
        return
      }

      // Success - set weather data
      setWeather(data)
      setCity(displayCity)
      setError('')

      // Fetch 5-day forecast using the same search city that worked
      const forecastResponse = await fetch(
        `${FORECAST_URL}?q=${searchCity}&appid=${API_KEY}&units=metric`
      )
      const forecastData = await forecastResponse.json()

      if (forecastResponse.ok) {
        // Group forecast data by day using consistent date format
        const dailyForecast = {}
        const today = new Date()
        today.setHours(0, 0, 0, 0) // Set to midnight for consistent comparison
        
        forecastData.list.forEach(item => {
          const forecastDate = new Date(item.dt * 1000)
          forecastDate.setHours(0, 0, 0, 0) // Set to midnight
          const dateKey = forecastDate.toISOString().split('T')[0] // Use YYYY-MM-DD format as key
          
          // Only include future days (tomorrow onwards)
          if (forecastDate > today) {
            if (!dailyForecast[dateKey]) {
              dailyForecast[dateKey] = []
            }
            dailyForecast[dateKey].push(item)
          }
        })

        // Sort dates and take first 7 days
        const sortedDates = Object.keys(dailyForecast).sort()
        const forecastArray = sortedDates
          .slice(0, 7) // Take first 7 days
          .map((dateKey, index) => {
            const items = dailyForecast[dateKey]
            const temps = items.map(item => item.main.temp)
            const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length
            const weather = items[0].weather[0]
            const dateObj = new Date(dateKey + 'T00:00:00')
            
            return {
              date: dateObj,
              temp: Math.round(avgTemp),
              weather: weather.main,
              description: weather.description,
              icon: weather.icon
            }
          })

        setForecast(forecastArray)
      }
    } catch (err) {
      setError('Failed to fetch weather data')
      console.error('Weather fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const getWeatherIcon = (iconCode) => {
    const icons = {
      '01d': '☀️', '01n': '🌙',
      '02d': '⛅', '02n': '☁️',
      '03d': '☁️', '03n': '☁️',
      '04d': '☁️', '04n': '☁️',
      '09d': '🌧️', '09n': '🌧️',
      '10d': '🌦️', '10n': '🌧️',
      '11d': '⛈️', '11n': '⛈️',
      '13d': '❄️', '13n': '❄️',
      '50d': '🌫️', '50n': '🌫️'
    }
    return icons[iconCode] || '🌤️'
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setShowSuggestions(false)
    fetchWeather(city)
  }

  const handleInputChange = (e) => {
    const value = e.target.value
    setCity(value)
    setSelectedSuggestionIndex(-1) // Reset selection when typing
    
    if (value.length > 0) {
      const filtered = popularCities.filter(city =>
        city.name.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 8) // Show max 8 suggestions
      setFilteredCities(filtered)
      setShowSuggestions(true)
      
      // Check if suggestions are scrollable
      setTimeout(() => {
        if (suggestionsRef.current) {
          const container = suggestionsRef.current
          const isScrollable = container.scrollHeight > container.clientHeight
          setCanScrollSuggestions({
            top: false,
            bottom: isScrollable
          })
        }
      }, 0)
    } else {
      setShowSuggestions(false)
      setFilteredCities([])
      setCanScrollSuggestions({ top: false, bottom: false })
    }
  }

  const handleCitySelect = (selectedCity) => {
    setCity(selectedCity.name)
    setShowSuggestions(false)
    fetchWeather(selectedCity.name)
  }

  const formatCityDisplay = (city) => {
    if (city.state && city.country) {
      return `${city.name}, ${city.state}, ${city.country}`
    } else if (city.state) {
      return `${city.name}, ${city.state}`
    } else if (city.country) {
      return `${city.name}, ${city.country}`
    } else {
      return city.name
    }
  }

  const handleClickOutside = (e) => {
    if (!e.target.closest('.search-container')) {
      setShowSuggestions(false)
    }
  }

  useEffect(() => {
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  // Initialize scroll state when forecast loads
  useEffect(() => {
    if (forecast && forecastContainerRef.current) {
      const container = forecastContainerRef.current
      // Check if content is scrollable
      const isScrollable = container.scrollWidth > container.clientWidth
      setCanScrollLeft(false)
      setCanScrollRight(isScrollable)
    }
  }, [forecast])

  // Update scroll indicators on window resize
  useEffect(() => {
    const handleResize = () => {
      if (forecastContainerRef.current && forecast) {
        handleForecastScroll()
      }
    }
    
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [forecast])

  const getBackgroundGradient = (weather) => {
    if (!weather) {
      console.log('No weather data, using default gradient')
      return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }
    
    const weatherMain = weather.weather?.[0]?.main || 'Clear'
    const weatherDescription = weather.weather?.[0]?.description?.toLowerCase() || ''
    const hour = new Date().getHours()
    const isNight = hour < 6 || hour > 18
    
    console.log('Weather data:', {
      main: weatherMain,
      description: weatherDescription,
      hour: hour,
      isNight: isNight
    })
    
    // Clear weather
    if (weatherMain === 'Clear') {
      if (isNight) {
        console.log('Using clear night gradient')
        return 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)'
      } else {
        console.log('Using clear day gradient')
        return 'linear-gradient(135deg, #f2994a 0%, #f2c94c 100%)'
      }
    }
    
    // Clouds weather
    if (weatherMain === 'Clouds') {
      if (isNight) {
        console.log('Using cloudy night gradient')
        return 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)'
      } else {
        console.log('Using cloudy day gradient')
        return 'linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)'
      }
    }
    
    // Rain weather
    if (weatherMain === 'Rain' || weatherMain === 'Drizzle') {
      console.log('Using rain gradient')
      return 'linear-gradient(135deg, #4b79a1 0%, #283e51 100%)'
    }
    
    // Snow weather
    if (weatherMain === 'Snow') {
      console.log('Using snow gradient')
      return 'linear-gradient(135deg, #e6dada 0%, #274046 100%)'
    }
    
    // Thunderstorm weather
    if (weatherMain === 'Thunderstorm') {
      console.log('Using thunderstorm gradient')
      return 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)'
    }
    
    // Mist/Fog weather
    if (weatherMain === 'Mist' || weatherMain === 'Fog' || weatherMain === 'Haze') {
      console.log('Using mist/fog gradient')
      return 'linear-gradient(135deg, #757f9a 0%, #d7dde8 100%)'
    }
    
    // Atmosphere weather (Dust, Sand, Ash)
    if (weatherMain === 'Atmosphere') {
      console.log('Using atmosphere gradient')
      return 'linear-gradient(135deg, #8B7355 0%, #D2B48C 100%)'
    }
    
    // Tornado weather
    if (weatherMain === 'Tornado') {
      console.log('Using tornado gradient')
      return 'linear-gradient(135deg, #373B44 0%, #4286f4 100%)'
    }
    
    // Squall weather
    if (weatherMain === 'Squalls') {
      console.log('Using squall gradient')
      return 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)'
    }
    
    // Default gradient for any other weather
    console.log('Using default gradient for weather:', weatherMain)
    return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  }

  return (
    <div className="weather-app-container" style={{ background: getBackgroundGradient(weather) }}>
      <div className="weather-card">
        {/* Search Section */}
        <div className="search-section">
          <div className="search-bar">
            <input
              type="text"
              value={city}
              onChange={handleInputChange}
              placeholder="Search city..."
              className="search-input"
              onKeyDown={handleKeyDown}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && selectedSuggestionIndex === -1) {
                  setShowSuggestions(false)
                  fetchWeather(city)
                }
              }}
            />
            {showSuggestions && filteredCities.length > 0 && (
              <div 
                className={`suggestions-dropdown ${canScrollSuggestions.top ? 'scrollable-top' : ''} ${canScrollSuggestions.bottom ? 'scrollable-bottom' : ''}`}
                ref={suggestionsRef}
                onScroll={handleSuggestionsScroll}
              >
                {filteredCities.map((city, index) => (
                  <div
                    key={index}
                    className={`suggestion-item ${index === selectedSuggestionIndex ? 'selected' : ''}`}
                    onClick={() => handleCitySelect(city)}
                    onMouseEnter={() => setSelectedSuggestionIndex(index)}
                  >
                    📍 {formatCityDisplay(city)}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button 
            onClick={() => getCurrentLocation(false)} 
            className="location-btn"
            disabled={loading}
          >
            {loading ? '🔄' : '📍'}
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        {weather && (
          <>
            {/* Current Weather Section */}
            <div className="current-weather">
              <div className="weather-info">
                <div className="location">
                  <h2>{weather.name}</h2>
                  <span className="country">{weather.sys?.country}</span>
                </div>
                <div className="temperature-display">
                  <span className="temp">{Math.round(weather.main?.temp || 0)}°</span>
                  <span className="condition">{weather.weather?.[0]?.description}</span>
                </div>
                <div className="weather-details">
                  <div className="detail-item">
                    <span className="label">Feels like</span>
                    <span className="value">{Math.round(weather.main?.feels_like || 0)}°</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Wind</span>
                    <span className="value">{(weather.wind?.speed || 0).toFixed(1)} m/s</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Humidity</span>
                    <span className="value">{weather.main?.humidity || 0}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Pressure</span>
                    <span className="value">{weather.main?.pressure || 0} hPa</span>
                  </div>
                </div>
              </div>
              <div className="weather-icon-large">
                {getWeatherIcon(weather.weather?.[0]?.icon)}
              </div>
            </div>

            {/* 7-Day Forecast Section */}
            {forecast && (
              <div className="forecast-section">
                <div className="forecast-header">
                  <h3>7-Day Forecast</h3>
                  <div className="forecast-controls">
                    <button 
                      className="forecast-nav-btn"
                      onClick={() => scrollForecast('left')}
                      disabled={!canScrollLeft}
                    >
                      ←
                    </button>
                    <button 
                      className="forecast-nav-btn"
                      onClick={() => scrollForecast('right')}
                      disabled={!canScrollRight}
                    >
                      →
                    </button>
                  </div>
                </div>
                <div 
                  className="forecast-container"
                  ref={forecastContainerRef}
                  onScroll={handleForecastScroll}
                >
                  {forecast.map((day, index) => {
                    // Get proper day name from the date
                    const dayName = day.date.toLocaleDateString('en-US', { weekday: 'short' })
                    
                    return (
                      <div 
                        key={index} 
                        className="forecast-item"
                        onClick={() => scrollToForecastItem(index)}
                      >
                        <div className="forecast-date">
                          {dayName}
                        </div>
                        <div className="forecast-icon">
                          {getWeatherIcon(day.icon)}
                        </div>
                        <div className="forecast-temp">
                          {day.temp}°
                        </div>
                        <div className="forecast-condition">
                          {day.description}
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="swipe-indicator">
                  {forecast.map((_, index) => (
                    <div 
                      key={index}
                      className={`swipe-dot ${index === forecastIndex ? 'active' : ''}`}
                      onClick={() => scrollToForecastItem(index)}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <span>Loading weather data...</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default Weather
