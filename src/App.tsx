import React, { useState, useEffect } from 'react';
import { Cloud } from 'lucide-react';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import { fetchWeatherData, fetchWeatherByCoords } from './services/weatherApi';
import { WeatherData } from './types/weather';

function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (city: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await fetchWeatherData(city);
      setWeather(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setWeather(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLocationRequest = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const data = await fetchWeatherByCoords(latitude, longitude);
          setWeather(data);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to fetch weather for your location');
        } finally {
          setIsLoading(false);
        }
      },
      (error) => {
        setIsLoading(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setError('Location access denied. Please enable location services and try again.');
            break;
          case error.POSITION_UNAVAILABLE:
            setError('Location information unavailable. Please try searching for a city instead.');
            break;
          case error.TIMEOUT:
            setError('Location request timed out. Please try again.');
            break;
          default:
            setError('An error occurred while retrieving your location.');
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const handleRetry = () => {
    setError(null);
    setWeather(null);
  };

  // Load default weather on app start
  useEffect(() => {
    handleSearch('London');
  }, []);

  const getBackgroundClass = () => {
    if (!weather) return 'bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600';
    
    const weatherMain = weather.weather[0].main.toLowerCase();
    const isDay = weather.dt > weather.sys.sunrise && weather.dt < weather.sys.sunset;
    
    if (weatherMain.includes('clear')) {
      return isDay 
        ? 'bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500'
        : 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900';
    } else if (weatherMain.includes('rain') || weatherMain.includes('drizzle')) {
      return 'bg-gradient-to-br from-gray-700 via-gray-800 to-gray-900';
    } else if (weatherMain.includes('cloud')) {
      return 'bg-gradient-to-br from-gray-500 via-gray-600 to-gray-700';
    } else if (weatherMain.includes('snow')) {
      return 'bg-gradient-to-br from-blue-200 via-blue-300 to-blue-400';
    } else if (weatherMain.includes('thunderstorm')) {
      return 'bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900';
    }
    
    return 'bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600';
  };

  return (
    <div className={`min-h-screen ${getBackgroundClass()} transition-all duration-1000 ease-in-out`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="bg-white/20 backdrop-blur-md rounded-full p-3">
              <Cloud className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">WeatherApp</h1>
          </div>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Get real-time weather information for any city around the world
          </p>
        </header>

        {/* Search Bar */}
        <SearchBar 
          onSearch={handleSearch}
          onLocationRequest={handleLocationRequest}
          isLoading={isLoading}
        />

        {/* Content */}
        <main className="flex justify-center">
          {isLoading && <LoadingSpinner />}
          
          {error && !isLoading && (
            <ErrorMessage message={error} onRetry={handleRetry} />
          )}
          
          {weather && !isLoading && !error && (
            <WeatherCard weather={weather} />
          )}
        </main>

        {/* Footer */}
        <footer className="text-center mt-16 text-white/60">
          <p className="text-sm">
            Weather data provided by OpenWeatherMap • Built with React & TypeScript
          </p>
          <p className="text-xs mt-2">
            ⚠️ Add your OpenWeatherMap API key in src/services/weatherApi.ts to fetch real data
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;