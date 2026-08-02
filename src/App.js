import { useState, useEffect, useCallback, useRef, useMemo } from "react";

// Open-Meteo: free weather API, no API key required.
const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

const DEFAULT_CITY = "New Delhi";

const WEATHER_CODES = {
  0: { label: "Clear sky", emoji: "☀️", family: "clear" },
  1: { label: "Mostly clear", emoji: "🌤️", family: "clear" },
  2: { label: "Partly cloudy", emoji: "⛅", family: "cloud" },
  3: { label: "Overcast", emoji: "☁️", family: "cloud" },
  45: { label: "Fog", emoji: "🌫️", family: "fog" },
  48: { label: "Freezing fog", emoji: "🌫️", family: "fog" },
  51: { label: "Light drizzle", emoji: "🌦️", family: "rain-light" },
  53: { label: "Drizzle", emoji: "🌦️", family: "rain-light" },
  55: { label: "Dense drizzle", emoji: "🌦️", family: "rain-light" },
  61: { label: "Light rain", emoji: "🌧️", family: "rain-light" },
  63: { label: "Rain", emoji: "🌧️", family: "rain-heavy" },
  65: { label: "Heavy rain", emoji: "🌧️", family: "rain-heavy" },
  71: { label: "Light snow", emoji: "🌨️", family: "snow" },
  73: { label: "Snow", emoji: "❄️", family: "snow" },
  75: { label: "Heavy snow", emoji: "❄️", family: "snow" },
  80: { label: "Rain showers", emoji: "🌦️", family: "rain-light" },
  81: { label: "Rain showers", emoji: "🌧️", family: "rain-heavy" },
  82: { label: "Violent showers", emoji: "🌧️", family: "rain-heavy" },
  95: { label: "Thunderstorm", emoji: "⛈️", family: "storm" },
  96: { label: "Thunderstorm w/ hail", emoji: "⛈️", family: "storm" },
  99: { label: "Severe thunderstorm", emoji: "⛈️", family: "storm" },
};

function describeCode(code) {
  return WEATHER_CODES[code] || { label: "Unknown", emoji: "🌡️", family: "cloud" };
}

function skyClassFor(family, isDay) {
  if (family === "clear") return isDay ? "sky-clear-day" : "sky-clear-night";
  if (family === "cloud") return isDay ? "sky-cloud-day" : "sky-cloud-night";
  if (family === "rain-light") return "sky-rain-light";
  if (family === "rain-heavy") return "sky-rain-heavy";
  if (family === "snow") return "sky-snow";
  if (family === "fog") return "sky-fog";
  if (family === "storm") return "sky-storm";
  return "sky-clear-day";
}

function themeClassFor(family, isDay) {
  const isLightBg = (family === "clear" && isDay) || family === "snow";
  return isLightBg ? "theme-light" : "theme-dark";
}

function iconClassFor(family) {
  if (family === "clear") return "icon-sun";
  if (family === "cloud") return "icon-cloud";
  if (family === "rain-light" || family === "rain-heavy") return "icon-rain";
  if (family === "snow") return "icon-snow";
  if (family === "storm") return "icon-storm";
  return "icon-cloud";
}

function dayLabel(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short" });
}

function WeatherBackground({ family, isDay }) {   
  const rainCount = family === "rain-heavy" || family === "storm" ? 70 : 45;

  const raindrops = useMemo(
    () =>
      Array.from({ length: rainCount }, () => ({
        left: Math.random() * 100,
        delay: -(Math.random() * 1.2).toFixed(2),
        duration: (0.5 + Math.random() * 0.4).toFixed(2),
        height: 14 + Math.random() * 18,
      })),
    [rainCount]
  );

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 50 }, () => ({
        left: Math.random() * 100,
        delay: -(Math.random() * 8).toFixed(2),
        duration: (6 + Math.random() * 6).toFixed(2),
        size: 3 + Math.random() * 4,
        drift: (Math.random() * 30 - 15).toFixed(0),
      })),
    []
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 35 }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 70,
        delay: (Math.random() * 4).toFixed(2),
        size: 1 + Math.random() * 1.6,
      })),
    []
  );

  const clouds = useMemo(
    () =>
      Array.from({ length: 4 }, (_, i) => ({
        top: 8 + i * 14 + Math.random() * 6,
        scale: 0.7 + Math.random() * 0.7,
        duration: 40 + Math.random() * 30,
        delay: -(Math.random() * 30).toFixed(0),
        opacity: 0.35 + Math.random() * 0.3,
      })),
    []
  );

  const showRain = family === "rain-light" || family === "rain-heavy" || family === "storm";
  const showSnow = family === "snow";
  const showSun = family === "clear" && isDay;
  const showMoon = family === "clear" && !isDay;
  const showStars = !isDay && (family === "clear" || family === "cloud" || family === "fog");
  const showClouds = family === "cloud" || family === "fog" || family === "storm" || family === "rain-heavy" || family === "rain-light";
  const showFogBands = family === "fog";
  const showLightning = family === "storm";

  return (
    <div className="weather-bg" aria-hidden="true">
      {showStars &&
        stars.map((s, i) => (
          <span
            key={i}
            className="star"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}

      {showSun && <div className="sun" />}
      {showMoon && <div className="moon" />}

      {showClouds &&
        clouds.map((c, i) => (
          <div
            key={i}
            className="cloud-shape"
            style={{
              top: `${c.top}%`,
              transform: `scale(${c.scale})`,
              opacity: c.opacity,
              animationDuration: `${c.duration}s`,
              animationDelay: `${c.delay}s`,
            }}
          />
        ))}

      {showFogBands && (
        <>
          <div className="fog-band" style={{ top: "30%", animationDuration: "26s" }} />
          <div className="fog-band" style={{ top: "55%", animationDuration: "34s", animationDelay: "-8s" }} />
          <div className="fog-band" style={{ top: "75%", animationDuration: "20s", animationDelay: "-4s" }} />
        </>
      )}

      {showRain &&
        raindrops.map((r, i) => (
          <span
            key={i}
            className="raindrop"
            style={{
              left: `${r.left}%`,
              height: `${r.height}px`,
              animationDelay: `${r.delay}s`,
              animationDuration: `${r.duration}s`,
            }}
          />
        ))}

      {showSnow &&
        snowflakes.map((s, i) => (
          <span
            key={i}
            className="snowflake"
            style={{
              left: `${s.left}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
              "--drift": `${s.drift}px`,
            }}
          />
        ))}

      {showLightning && <div className="lightning" />}
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [activeCity, setActiveCity] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(null);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [errorMessage, setErrorMessage] = useState("");

  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const skipNextSuggestFetch = useRef(false);

  const [selectedDay, setSelectedDay] = useState(null);

  const fetchWeatherByCoords = useCallback(async (latitude, longitude, place) => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const forecastRes = await fetch(
        `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}` +
          `&current_weather=true` +
          `&daily=weathercode,temperature_2m_max,temperature_2m_min` +
          `&timezone=auto`
      );
      if (!forecastRes.ok) {
        throw new Error("forecast-failed");
      }
      const forecastData = await forecastRes.json();
      setWeather({
        place,
        current: forecastData.current_weather,
        daily: forecastData.daily,
      });
      setSelectedDay(null);
      setStatus("ready");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        "Something went wrong while fetching the forecast. Check your connection and try again."
      );
    }
  }, []);

  const fetchWeather = useCallback(
    async (cityName) => {
      setStatus("loading");
      setErrorMessage("");

      try {

        const geoRes = await fetch(
          `${GEOCODE_URL}?name=${encodeURIComponent(cityName)}&count=1`
        );
        if (!geoRes.ok) {
          throw new Error("geocoding-failed");
        }
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
          setStatus("error");
          setErrorMessage(
            `We couldn't find a place called "${cityName}". Check the spelling and try again.`
          );
          return;
        }

        const { latitude, longitude, name, country, admin1 } = geoData.results[0];
        const place = [name, admin1, country].filter(Boolean).join(", ");

        await fetchWeatherByCoords(latitude, longitude, place);
      } catch (err) {
        setStatus("error");
        setErrorMessage(
          "Something went wrong while fetching the forecast. Check your connection and try again."
        );
      }
    },
    [fetchWeatherByCoords]
  );

  useEffect(() => {
    fetchWeather(activeCity);
  }, [activeCity, fetchWeather]);

  useEffect(() => {
    if (skipNextSuggestFetch.current) {
      skipNextSuggestFetch.current = false;
      return;
    }
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `${GEOCODE_URL}?name=${encodeURIComponent(trimmed)}&count=5`
        );
        if (!res.ok) return;
        const data = await res.json();
        setSuggestions(data.results || []);
        setShowDropdown(true);
      } catch {
      
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  const activeCondition = useMemo(() => {
    if (!weather) return { family: "clear", isDay: true };
    if (selectedDay === null) {
      const { family } = describeCode(weather.current.weathercode);
      return { family, isDay: weather.current.is_day === 1 };
    }
    const { family } = describeCode(weather.daily.weathercode[selectedDay]);
    return { family, isDay: true }; 
  }, [weather, selectedDay]);

  useEffect(() => {
    document.body.className = `${skyClassFor(activeCondition.family, activeCondition.isDay)} ${themeClassFor(
      activeCondition.family,
      activeCondition.isDay
    )}`;
  }, [activeCondition]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setShowDropdown(false);
    setActiveCity(trimmed);
  }

  function selectSuggestion(result) {
    const place = [result.name, result.admin1, result.country].filter(Boolean).join(", ");
    skipNextSuggestFetch.current = true;
    setQuery(place);
    setSuggestions([]);
    setShowDropdown(false);
    fetchWeatherByCoords(result.latitude, result.longitude, place);
  }

  return (
    <>
      <WeatherBackground
  key={`${activeCondition.family}-${activeCondition.isDay}`}
  family={activeCondition.family}
  isDay={activeCondition.isDay}
/>

      <div className="app">
        <div className="brand">
          <h1>Skyline</h1>
          <span>live forecast</span>
        </div>

      <form className="search-row" onSubmit={handleSubmit} autoComplete="off">
        <div className="search-wrap">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 120)}
            placeholder="Search a city…"
            aria-label="City name"
          />
          {showDropdown && suggestions.length > 0 && (
            <ul className="suggestions">
              {suggestions.map((r) => (
                <li
                  key={r.id}
                  onMouseDown={() => selectSuggestion(r)}
                >
                  <span className="s-name">{r.name}</span>
                  <span className="s-meta">
                    {[r.admin1, r.country].filter(Boolean).join(", ")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Loading…" : "Search"}
        </button>
      </form>

      {status === "loading" && (
        <div className="status-box">Fetching the latest conditions…</div>
      )}

      {status === "error" && (
        <div className="status-box error">
          {errorMessage}
          <br />
          <button className="retry-btn" onClick={() => fetchWeather(activeCity)}>
            Try again
          </button>
        </div>
      )}

      {status === "ready" && weather && (
        <>
          <section className="hero">
            <div className="hero-left">
              <span className={`icon-stage ${iconClassFor(describeCode(weather.current.weathercode).family)}`}>
                {describeCode(weather.current.weathercode).emoji}
              </span>
              <div className="temp-block">
                <div className="temp">{Math.round(weather.current.temperature)}°C</div>
                <div className="desc">{describeCode(weather.current.weathercode).label}</div>
                <div className="place">{weather.place}</div>
              </div>
            </div>

            <div className="stat-grid">
              <div className="stat-card">
                <div className="label">Wind</div>
                <div className="value">{Math.round(weather.current.windspeed)} km/h</div>
              </div>
              <div className="stat-card">
                <div className="label">Today high</div>
                <div className="value">
                  {Math.round(weather.daily.temperature_2m_max[0])}°
                </div>
              </div>
              <div className="stat-card">
                <div className="label">Today low</div>
                <div className="value">
                  {Math.round(weather.daily.temperature_2m_min[0])}°
                </div>
              </div>
            </div>
          </section>

          <h2 className="forecast-heading">5-day forecast</h2>
          <p className="forecast-hint">Tap a day to preview its sky</p>
          <div className="forecast-strip">
            {weather.daily.time.slice(0, 5).map((date, i) => {
              const code = weather.daily.weathercode[i];
              const { emoji, label } = describeCode(code);
              const isActive = selectedDay === i;
              return (
                <button
                  type="button"
                  className={`forecast-card${isActive ? " active" : ""}`}
                  key={date}
                  onClick={() => setSelectedDay(isActive ? null : i)}
                  aria-pressed={isActive}
                  title={`Preview ${label} background`}
                >
                  <div className="day">{i === 0 ? "Today" : dayLabel(date)}</div>
                  <div className="icon" title={label}>
                    {emoji}
                  </div>
                  <div>
                    <span className="hi">{Math.round(weather.daily.temperature_2m_max[i])}°</span>
                    <span className="lo">{Math.round(weather.daily.temperature_2m_min[i])}°</span>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      <footer className="hint">Data: Open-Meteo · updates on search</footer>
      </div>
    </>
  );
}
