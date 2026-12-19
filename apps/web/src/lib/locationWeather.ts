export interface LocationWeatherResult {
  location: string;
  lat: number | undefined;
  lng: number | undefined;
  weather: string;
  weatherIcon: string;
  weatherDetailed: string;
  status: 'success' | 'partial' | 'unavailable';
}

const UNAVAILABLE_RESULT: LocationWeatherResult = {
  location: '',
  lat: undefined,
  lng: undefined,
  weather: '',
  weatherIcon: '',
  weatherDetailed: '',
  status: 'unavailable',
};

export function mapWmoWeatherCode(code: number): { icon: string; label: string } {
  if (code === 0) return { icon: '☀️', label: 'Clear & Sunny' };
  if (code === 1 || code === 2) return { icon: '🌤️', label: 'Partly Cloudy' };
  if (code === 3) return { icon: '☁️', label: 'Overcast' };
  if (code === 45 || code === 48) return { icon: '🌫️', label: 'Misty Fog' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { icon: '🌧️', label: 'Light Rain' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { icon: '❄️', label: 'Snowy' };
  }
  if (code >= 95 && code <= 99) return { icon: '⛈️', label: 'Thunderstorm' };
  return { icon: '🌤️', label: 'Mild' };
}

function getCurrentCoords(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      reject(new Error('Geolocation unavailable'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude);
        const lng = Number(position.coords.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          resolve({ lat, lng });
        } else {
          reject(new Error('Invalid coordinates'));
        }
      },
      (err) => {
        reject(err);
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 300000,
      }
    );
  });
}

async function fetchLocationName(lat: number, lng: number): Promise<string> {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(lng)}&localityLanguage=en`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Reverse geocode failed: ${res.status}`);
  }
  const data = await res.json();
  const cityOrLocality = (data?.city || data?.locality || data?.principalSubdivision || '').trim();
  const country = (data?.countryName || '').trim();
  if (cityOrLocality && country) {
    return `${cityOrLocality}, ${country}`;
  }
  return cityOrLocality || country || '';
}

async function fetchCurrentWeather(
  lat: number,
  lng: number
): Promise<{ weather: string; weatherIcon: string }> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(lng)}&current=temperature_2m,weather_code&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Weather fetch failed: ${res.status}`);
  }
  const data = await res.json();
  const temp = data?.current?.temperature_2m;
  const code = data?.current?.weather_code;
  if (typeof temp !== 'number' || typeof code !== 'number') {
    throw new Error('Incomplete weather response');
  }
  const { icon, label } = mapWmoWeatherCode(code);
  return {
    weather: `${Math.round(temp)}°C ${label}`,
    weatherIcon: icon,
  };
}

/**
 * Detects browser geolocation, reverse-geocodes city/country via BigDataCloud,
 * and fetches current temperature & WMO condition via Open-Meteo.
 * Never returns fake fallback coordinates or hardcoded cities if unavailable.
 */
export async function detectLocationAndWeather(): Promise<LocationWeatherResult> {
  let coords: { lat: number; lng: number };
  try {
    coords = await getCurrentCoords();
  } catch {
    return UNAVAILABLE_RESULT;
  }

  const { lat, lng } = coords;
  const [locRes, weatherRes] = await Promise.allSettled([
    fetchLocationName(lat, lng),
    fetchCurrentWeather(lat, lng),
  ]);

  const location = locRes.status === 'fulfilled' ? locRes.value : '';
  const weather = weatherRes.status === 'fulfilled' ? weatherRes.value.weather : '';
  const weatherIcon = weatherRes.status === 'fulfilled' ? weatherRes.value.weatherIcon : '';
  const weatherDetailed =
    weather && location ? `${weather} · ${location}` : weather;

  const status: LocationWeatherResult['status'] =
    location && weather ? 'success' : location || weather ? 'partial' : 'unavailable';

  return {
    location,
    lat,
    lng,
    weather,
    weatherIcon,
    weatherDetailed,
    status,
  };
}
