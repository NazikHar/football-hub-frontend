function getWeatherLabel(code) {
  if (code === 0) return "Ясно ☀️";
  if (code <= 3) return "Мінлива хмарність ⛅";
  if (code <= 48) return "Туман 🌫️";
  if (code <= 67) return "Дощ 🌧️";
  if (code <= 77) return "Сніг ❄️";
  return "Опади / гроза ⛈️";
}

export function ForecastCard({ date, maxTemp, minTemp, windSpeed, weatherCode }) {
  return (
    <article className="forecast-card">
      <p className="forecast-date">{date}</p>
      <p className="forecast-desc">{getWeatherLabel(weatherCode)}</p>
      <p className="forecast-temp">
        <strong>{Math.round(maxTemp)}°C</strong> / {Math.round(minTemp)}°C
      </p>
      <p className="forecast-wind">Вітер: {windSpeed} км/год</p>
    </article>
  );
}