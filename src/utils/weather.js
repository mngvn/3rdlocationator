// Open-Meteo for current/forecast weather (free, no key)
// RainViewer for live radar tiles (free, no key)

export const WEATHER_CODES = {
  0:  { emoji: "☀️",  label: "Clear" },
  1:  { emoji: "🌤️", label: "Mostly clear" },
  2:  { emoji: "⛅",  label: "Partly cloudy" },
  3:  { emoji: "☁️",  label: "Cloudy" },
  45: { emoji: "🌫️", label: "Fog" },
  48: { emoji: "🌫️", label: "Rime fog" },
  51: { emoji: "🌦️", label: "Light drizzle" },
  53: { emoji: "🌦️", label: "Drizzle" },
  55: { emoji: "🌧️", label: "Heavy drizzle" },
  61: { emoji: "🌧️", label: "Light rain" },
  63: { emoji: "🌧️", label: "Rain" },
  65: { emoji: "🌧️", label: "Heavy rain" },
  71: { emoji: "🌨️", label: "Light snow" },
  73: { emoji: "🌨️", label: "Snow" },
  75: { emoji: "❄️",  label: "Heavy snow" },
  77: { emoji: "❄️",  label: "Snow grains" },
  80: { emoji: "🌦️", label: "Showers" },
  81: { emoji: "🌧️", label: "Rain showers" },
  82: { emoji: "⛈️", label: "Heavy showers" },
  85: { emoji: "🌨️", label: "Snow showers" },
  86: { emoji: "❄️",  label: "Heavy snow showers" },
  95: { emoji: "⛈️", label: "Thunderstorm" },
  96: { emoji: "⛈️", label: "Thunder w/ hail" },
  99: { emoji: "⛈️", label: "Heavy thunderstorm" },
};

export async function fetchWeather({ lat, lon }) {
  const params = new URLSearchParams({
    // Rounded to about 1 km: weather doesn't need to know someone's address.
    latitude: lat.toFixed(2),
    longitude: lon.toFixed(2),
    current: "temperature_2m,weather_code,wind_speed_10m",
    daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    temperature_unit: "fahrenheit",
    wind_speed_unit: "mph",
    timezone: "auto",
    forecast_days: "1",
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error("Weather fetch failed");
  return res.json();
}

// Since January 2026 RainViewer's free tiles stop at zoom 7 and come in one
// color scheme (2, "Universal Blue"). Leaflet stretches them when zoomed in.
export const RADAR_MAX_NATIVE_ZOOM = 7;
const RADAR_COLOR_SCHEME = 2;

// The newest radar frame as { url, time }, with url a Leaflet tile template.
export async function fetchRadarFrame() {
  const res = await fetch("https://api.rainviewer.com/public/weather-maps.json");
  if (!res.ok) throw new Error("Radar fetch failed");
  const data = await res.json();
  const latest = data.radar?.past?.at(-1);
  if (!latest) return null;
  return {
    url: `${data.host}${latest.path}/256/{z}/{x}/{y}/${RADAR_COLOR_SCHEME}/1_1.png`,
    time: latest.time,
  };
}
