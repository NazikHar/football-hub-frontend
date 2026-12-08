import { useEffect, useState } from "react";
import { BrowserRouter, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { StadiumWeather } from "./components/StadiumWeather";
import { HomePage } from "./pages/HomePage";
import { MatchesPage } from "./pages/MatchesPage";
import { TournamentsPage } from "./pages/TournamentsPage";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user || null);
        if (data.theme) setTheme(data.theme);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.body.className = theme === "dark" ? "night-theme" : "";
  }, [theme]);

  async function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    await fetch("/api/theme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: nextTheme })
    }).catch(() => {});
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="app-header">
          <div className="header-inner">
            <span className="brand-title">⚽ FOOTBALL HUB</span>
            <nav className="main-nav">
              <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
                Головна
              </NavLink>
              <NavLink to="/matches" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
                Матчі та API
              </NavLink>
              <NavLink to="/tournaments" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
                Турніри
              </NavLink>
              <NavLink to="/weather" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
                Погода (Лаб 4)
              </NavLink>
            </nav>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <a href="/auth" className="btn-primary nav-auth-btn">
                {user ? `Кабінет (${user})` : "Увійти"}
              </a>
              <button type="button" onClick={toggleTheme} className="btn-primary nav-auth-btn">
                {theme === "dark" ? "☀️ Денна тема" : "🌙 Нічна тема"}
              </button>
            </div>
          </div>
        </header>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/matches" element={<MatchesPage />} />
            <Route path="/tournaments" element={<TournamentsPage />} />
            <Route path="/weather" element={<StadiumWeather />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;