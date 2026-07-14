import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Cloud,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Sun,
  Wind,
  Waves,
  ThermometerSun,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Get API key from environment variable
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

// Debug API key (only in development)
if (import.meta.env.DEV) {
  console.log("API Key length:", API_KEY?.length);
  console.log("API Key first 4 chars:", API_KEY?.substring(0, 4));
  console.log("API Key last 4 chars:", API_KEY?.substring(API_KEY.length - 4));
}

interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  icon: string;
  feelsLike: number;
  waveHeight?: number;
  visibility?: number;
}

interface WeatherDisplayProps {
  location?: string;
  className?: string;
}

const WeatherDisplay = ({ location, className }: WeatherDisplayProps) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        setLoading(true);

        if (!API_KEY) {
          throw new Error(
            "OpenWeather API key is not configured. Please add VITE_OPENWEATHER_API_KEY to your .env file."
          );
        }

        // Fetch current weather using the official endpoint format
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&units=metric&appid=${API_KEY}`;
        console.log(
          "Weather URL (without key):",
          weatherUrl.replace(API_KEY, "API_KEY")
        );

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
          const errorData = await weatherResponse.json().catch(() => null);
          console.error("Weather API error details:", errorData);

          // Handle specific error codes from OpenWeather API
          if (weatherResponse.status === 401) {
            throw new Error(
              "Invalid API key. Please check your OpenWeather API key."
            );
          } else if (weatherResponse.status === 404) {
            const safeLocation =
              typeof location === "string" && location.trim().length > 0
                ? `"${location.trim()}"`
                : "this location";

            throw new Error(
              `We couldn't find weather data for ${safeLocation}. Try a nearby city or check your spelling.`
            );
          } else if (weatherResponse.status === 429) {
            throw new Error("API call limit exceeded. Please try again later.");
          } else {
            throw new Error(
              `Weather API error: ${weatherResponse.statusText} - ${errorData?.message || ""}`
            );
          }
        }

        const weatherData = await weatherResponse.json();

        // Fetch marine data if available (requires OpenWeatherMap Marine API subscription)
        let marineData = null;
        try {
          const marineUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(location)}&units=metric&appid=${API_KEY}`;
          const marineResponse = await fetch(marineUrl);
          if (marineResponse.ok) {
            marineData = await marineResponse.json();
          }
        } catch (marineError) {
          console.warn("Marine data not available:", marineError);
        }

        // Process and combine the data
        const processedWeather: WeatherData = {
          location: weatherData.name,
          temperature: Math.round(weatherData.main.temp),
          condition: weatherData.weather[0].main,
          humidity: weatherData.main.humidity,
          windSpeed: Math.round(weatherData.wind.speed * 3.6), // Convert m/s to km/h
          windDirection: getWindDirection(weatherData.wind.deg),
          icon: getWeatherIconCode(weatherData.weather[0].id),
          feelsLike: Math.round(weatherData.main.feels_like),
          waveHeight: marineData?.list?.[0]?.wave?.height || undefined,
          visibility: weatherData.visibility / 1000, // Convert meters to kilometers
        };

        setWeather(processedWeather);
        setError(null);
      } catch (err) {
        console.error("Error fetching weather data:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to fetch weather data. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();

    // Set up interval to refresh weather data every 30 minutes
    const interval = setInterval(
      () => {
        fetchWeather();
      },
      30 * 60 * 1000
    );

    return () => clearInterval(interval);
  }, [location]);

  const getWindDirection = (degrees: number): string => {
    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  const getWeatherIconCode = (weatherId: number): string => {
    if (weatherId >= 200 && weatherId < 300) return "storm";
    if (weatherId >= 300 && weatherId < 400) return "drizzle";
    if (weatherId >= 500 && weatherId < 600) return "rain";
    if (weatherId >= 600 && weatherId < 700) return "snow";
    if (weatherId >= 700 && weatherId < 800) return "cloud";
    if (weatherId === 800) return "sun";
    return "cloud";
  };

  const getWeatherIcon = (iconCode: string) => {
    switch (iconCode.toLowerCase()) {
      case "cloud":
        return <Cloud className="h-8 w-8 text-gray-400" />;
      case "rain":
        return <CloudRain className="h-8 w-8 text-blue-400" />;
      case "drizzle":
        return <CloudDrizzle className="h-8 w-8 text-blue-300" />;
      case "snow":
        return <CloudSnow className="h-8 w-8 text-blue-100" />;
      case "storm":
        return <CloudLightning className="h-8 w-8 text-purple-400" />;
      case "sun":
      default:
        return <Sun className="h-8 w-8 text-yellow-400" />;
    }
  };

  if (loading) {
    return (
      <Card className={cn("overflow-hidden", className)}>
        <CardContent className="p-6">
          <div className="flex justify-center items-center h-32">
            <div className="animate-pulse flex space-x-4">
              <div className="rounded-full bg-slate-200 h-10 w-10"></div>
              <div className="flex-1 space-y-3 py-1">
                <div className="h-2 bg-slate-200 rounded"></div>
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="h-2 bg-slate-200 rounded col-span-2"></div>
                    <div className="h-2 bg-slate-200 rounded col-span-1"></div>
                  </div>
                  <div className="h-2 bg-slate-200 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={cn("overflow-hidden", className)}>
        <CardContent className="p-6">
          <div className="text-center bg-blue-50 border border-blue-200 text-blue-700 px-3 py-4 rounded-md">
            <p className="font-medium">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!weather) return null;

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 pb-2">
        <CardTitle className="text-lg font-medium flex items-center justify-between">
          <span>Weather Conditions</span>
          <span className="text-sm font-normal text-muted-foreground">
            {weather.location}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center">
            {getWeatherIcon(weather.icon)}
            <div className="ml-3">
              <div className="text-3xl font-bold">{weather.temperature}°C</div>
              <div className="text-muted-foreground">{weather.condition}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-2 mt-4 md:mt-0">
            <div className="flex items-center">
              <ThermometerSun className="h-4 w-4 mr-2 text-orange-400" />
              <span className="text-sm">Feels like: {weather.feelsLike}°C</span>
            </div>
            <div className="flex items-center">
              <Wind className="h-4 w-4 mr-2 text-blue-400" />
              <span className="text-sm">
                Wind: {weather.windSpeed} km/h {weather.windDirection}
              </span>
            </div>
            <div className="flex items-center">
              <Cloud className="h-4 w-4 mr-2 text-gray-400" />
              <span className="text-sm">Humidity: {weather.humidity}%</span>
            </div>
            {weather.waveHeight && (
              <div className="flex items-center">
                <Waves className="h-4 w-4 mr-2 text-blue-500" />
                <span className="text-sm">Waves: {weather.waveHeight}m</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default WeatherDisplay;
