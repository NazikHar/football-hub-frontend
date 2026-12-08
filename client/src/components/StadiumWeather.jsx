import { useEffect, useState } from "react";
import { ForecastCard } from "./ForecastCard";
import { Loader } from "./Loader";

const PRESET_STADIUMS = [
  { label: "Київ (НСК Олімпійський)", lat: 50.4333, lon: 30.5217 },
  { label: "Лондон (Емірейтс)", lat: 51.5549, lon: -0.1084 },
  { label: "Мадрид (Сантьяго Бернабеу)", lat: 40.4531, lon: -3.6883 }
];

export function StadiumWeather() {
  const [cityQuery, setCityQuery] = useState("");
  const [locationName, setLocationName] = useState(PRESET_STADIUMS[0].label);
  const [forecast, setForecast] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchWeatherByCoords(lat, lon, displayName) {
    if (isLoading) return; // Додатковий захист від одночасних запитів

    setIsLoading(true);
    setError("");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // Таймаут 8 сек

    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max` +
        `&timezone=auto&forecast_days=5`;

      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`Сервер повернув помилку HTTP ${response.status}`);
      }

      const data = await response.json();
      const days = data.daily.time.map((date, idx) => ({
        date,
        weatherCode: data.daily.weather_code[idx],
        maxTemp: data.daily.temperature_2m_max[idx],
        minTemp: data.daily.temperature_2m_min[idx],
        windSpeed: data.daily.wind_speed_10m_max[idx]
      }));

      setLocationName(displayName);
      setForecast(days);
    } catch (err) {
      if (err.name === "AbortError") {
        setError("Перевищено час очікування відповіді від сервера (таймаут 8 с).");
      } else {
        setError(err.message || "Не вдалося отримати прогноз погоди.");
      }
    } finally {
      clearTimeout(timeoutId);
      setIsLoading(false);
    }
  }

  async function handleCitySearch(event) {
    event.preventDefault();
    const trimmed = cityQuery.trim();
    if (!trimmed || isLoading) return;

    setIsLoading(true);
    setError("");

    try {
      const geoUrl =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}` +
        `&count=1&language=uk&format=json`;

      const geoRes = await fetch(geoUrl);
      if (!geoRes.ok) {
        throw new Error(`Помилка пошуку міста: HTTP ${geoRes.status}`);
      }

      const geoData = await geoRes.json();
      if (!geoData.results || geoData.results.length === 0) {
        throw new Error(`Місто «${trimmed}» не знайдено. Перевірте назву.`);
      }

      const { latitude, longitude, name, country } = geoData.results[0];
      setIsLoading(false);
      await fetchWeatherByCoords(latitude, longitude, `${name}, ${country}`);
    } catch (err) {
      setError(err.message || "Помилка пошуку координат міста.");
      setIsLoading(false);
    }
  }

  function handleGeolocation() {
    if (!navigator.geolocation) {
      setError("Ваш браузер не підтримує Geolocation API.");
      return;
    }

    setIsLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLoading(false);
        fetchWeatherByCoords(
          pos.coords.latitude,
          pos.coords.longitude,
          "Ваша поточна локація"
        );
      },
      () => {
        setIsLoading(false);
        setError("Доступ до геолокації відхилено або недоступний.");
      }
    );
  }

  // Початкове завантаження погоди для Києва
  useEffect(() => {
    const kiev = PRESET_STADIUMS[0];
    fetchWeatherByCoords(kiev.lat, kiev.lon, kiev.label);
  }, []);

  return (
    <section className="weather-panel">
      <div className="weather-header">
        <h2>Погода на стадіонах (5 днів)</h2>
        <p className="location-label">Локація: <strong>{locationName}</strong></p>
      </div>

      <form className="search-form" onSubmit={handleCitySearch}>
        <input
          type="text"
          value={cityQuery}
          onChange={(e) => setCityQuery(e.target.value)}
          placeholder="Введіть місто (наприклад, Львів, Barcelona)..."
          disabled={isLoading}
        />
        <button type="submit" className="btn-primary" disabled={isLoading}>
          Пошук
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={handleGeolocation}
          disabled={isLoading}
        >
          Погода біля мене
        </button>
      </form>

      <div className="presets-row">
        {PRESET_STADIUMS.map((stadium) => (
          <button
            key={stadium.label}
            type="button"
            className="preset-btn"
            disabled={isLoading}
            onClick={() => fetchWeatherByCoords(stadium.lat, stadium.lon, stadium.label)}
          >
            {stadium.label}
          </button>
        ))}
      </div>

      {isLoading && <Loader />}

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      {!isLoading && !error && (
        <div className="forecast-grid">
          {forecast.map((day) => (
            <ForecastCard key={day.date} {...day} />
          ))}
        </div>
      )}
    </section>
  );
}