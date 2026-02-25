import React, { useEffect, useRef, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Whether = () => {
  const inputRef = useRef();
  const [data, setdata] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const getWeatherBg = (iconCode) => {
    if (!iconCode) return { from: "#0f2027", via: "#203a43", to: "#2c5364" };
    const code = iconCode.slice(0, 2);
    const map = {
      "01": { from: "#1a1a2e", via: "#16213e", to: "#0f3460" }, // clear sky
      "02": { from: "#1c2b3a", via: "#243447", to: "#1a3a5c" }, // few clouds
      "03": { from: "#1e2a38", via: "#2d3e50", to: "#1b2a3b" }, // scattered clouds
      "04": { from: "#1a1f2e", via: "#25304a", to: "#1d2840" }, // broken clouds
      "09": { from: "#0d1b2a", via: "#1b2d42", to: "#0f2233" }, // shower rain
      10: { from: "#0a1628", via: "#142437", to: "#0d1f33" }, // rain
      11: { from: "#0d0d1a", via: "#1a1a35", to: "#100f28" }, // thunderstorm
      13: { from: "#1a2a3a", via: "#2a3f52", to: "#1e3348" }, // snow
      50: { from: "#1c2b3a", via: "#2e4057", to: "#1e3045" }, // mist
    };
    return map[code] || map["01"];
  };

  const getAccentColor = (iconCode) => {
    if (!iconCode) return "#6ea8fe";
    const code = iconCode.slice(0, 2);
    const accents = {
      "01": "#FFD700",
      "02": "#a8c6e8",
      "03": "#b0c4d8",
      "04": "#91a9bd",
      "09": "#4db8ff",
      10: "#58a6ff",
      11: "#bf8dff",
      13: "#c8e6f9",
      50: "#b8cfd8",
    };
    return accents[code] || "#6ea8fe";
  };

  const search = async (city) => {
    if (city === "") {
      toast.warn("Please enter a city name!", { icon: "🌍" });
      return;
    }
    setLoading(true);
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${import.meta.env.VITE_WEATHER_API}`;
      const response = await fetch(url);
      const json = await response.json();
      if (!response.ok) {
        toast.error(json.message || "City not found", { icon: "❌" });
        setLoading(false);
        return;
      }
      const icon = `https://openweathermap.org/img/wn/${json.weather[0].icon}@2x.png`;
      setdata({
        humidity: json.main.humidity,
        wind: json.wind.speed,
        temperature: Math.floor(json.main.temp),
        feels_like: Math.floor(json.main.feels_like),
        temp_min: Math.floor(json.main.temp_min),
        temp_max: Math.floor(json.main.temp_max),
        pressure: json.main.pressure,
        visibility: json.visibility
          ? (json.visibility / 1000).toFixed(1)
          : "N/A",
        description: json.weather[0].description,
        location: json.name,
        country: json.sys.country,
        icon: icon,
        iconCode: json.weather[0].icon,
      });
    } catch (error) {
      toast.error("Failed to fetch weather data", { icon: "⚠️" });
      setdata(false);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") search(inputRef.current.value);
  };

  useEffect(() => {
    search("Delhi");
  }, []);

  const bg = getWeatherBg(data?.iconCode);
  const accent = getAccentColor(data?.iconCode);

  return (
    <div className="weather-wrapper" style={{ "--accent": accent }}>
      {/* Animated background blobs */}
      <div
        className="blob blob-1"
        style={{
          background: `radial-gradient(circle, ${accent}44 0%, transparent 70%)`,
        }}
      />
      <div
        className="blob blob-2"
        style={{
          background: `radial-gradient(circle, ${accent}22 0%, transparent 70%)`,
        }}
      />
      <div className="blob blob-3" />

      <div className="weather-card">
        {/* Header */}
        <div className="card-header">
          <div className="header-icon">🌤️</div>
          <h1 className="app-title">WeatherNow</h1>
          <p className="app-subtitle">Real-time weather insights</p>
        </div>

        {/* Search */}
        <div className={`search-container ${searchFocused ? "focused" : ""}`}>
          <svg
            className="search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search for a city..."
            className="search-input"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            onKeyDown={handleKeyDown}
          />
          <button
            onClick={() => search(inputRef.current.value)}
            className="search-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="spinner" />
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                width="18"
                height="18"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            )}
          </button>
        </div>

        {/* Weather Content */}
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Fetching weather data...</p>
          </div>
        ) : data ? (
          <div className="weather-content">
            {/* Location */}
            <div className="location-row">
              <svg
                className="location-pin"
                viewBox="0 0 24 24"
                fill="currentColor"
                width="16"
                height="16"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
              </svg>
              <span className="city-name">{data.location}</span>
              <span className="country-badge">{data.country}</span>
            </div>

            {/* Main Temp Display */}
            <div className="temp-display">
              <img
                src={data.icon}
                alt={data.description}
                className="weather-icon"
              />
              <div className="temp-info">
                <div className="temperature" style={{ color: accent }}>
                  {data.temperature}
                  <span className="temp-unit">°C</span>
                </div>
                <div className="weather-desc">{data.description}</div>
              </div>
            </div>

            {/* Feels like + range */}
            <div className="temp-meta">
              <span>
                Feels like <strong>{data.feels_like}°C</strong>
              </span>
              <span className="separator">•</span>
              <span>
                <strong>{data.temp_min}°</strong> /{" "}
                <strong>{data.temp_max}°</strong>
              </span>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
              <StatCard
                icon="💧"
                value={`${data.humidity}%`}
                label="Humidity"
                accent={accent}
              />
              <StatCard
                icon="🌬️"
                value={`${data.wind} m/s`}
                label="Wind Speed"
                accent={accent}
              />
              <StatCard
                icon="🔭"
                value={`${data.visibility} km`}
                label="Visibility"
                accent={accent}
              />
              <StatCard
                icon="🧭"
                value={`${data.pressure} hPa`}
                label="Pressure"
                accent={accent}
              />
            </div>
          </div>
        ) : (
          <div className="error-state">
            <div className="error-icon">🌧️</div>
            <p className="error-title">No Data Available</p>
            <p className="error-sub">Try searching for a different city</p>
          </div>
        )}

        <ToastContainer
          position="bottom-center"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
          toastStyle={{
            borderRadius: "16px",
            backdropFilter: "blur(20px)",
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.2)",
          }}
        />
      </div>
    </div>
  );
};

const StatCard = ({ icon, value, label, accent }) => (
  <div className="stat-card">
    <div className="stat-icon">{icon}</div>
    <div className="stat-value" style={{ color: accent }}>
      {value}
    </div>
    <div className="stat-label">{label}</div>
  </div>
);

export default Whether;
