import { WEATHER_CODES } from "../utils/weather.js";

export default function WeatherWidget({ weather }) {
  const now = weather?.current;
  if (!now) return null;
  const { emoji, label } = WEATHER_CODES[now.weather_code] || { emoji: "🌡️", label: "" };
  const high = weather.daily?.temperature_2m_max?.[0];
  const low = weather.daily?.temperature_2m_min?.[0];
  const rain = weather.daily?.precipitation_probability_max?.[0];

  return (
    <div className="map-chip weather" title={`Wind ${Math.round(now.wind_speed_10m)} mph`}>
      <span aria-hidden="true">{emoji}</span>
      <strong>{Math.round(now.temperature_2m)}°</strong>
      <span className="weather-extra">
        {label}
        {high != null && low != null && ` · H ${Math.round(high)}° L ${Math.round(low)}°`}
        {rain > 0 && ` · ${rain}% rain`}
      </span>
    </div>
  );
}
