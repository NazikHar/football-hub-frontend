import { useState } from "react";

const LEAGUES = {
  epl: {
    name: "Англійська Прем'єр-ліга",
    rows: [
      { pos: 1, team: "Арсенал", played: 20, wins: 14, draws: 4, losses: 2, pts: 46 },
      { pos: 2, team: "Манчестер Сіті", played: 20, wins: 13, draws: 5, losses: 2, pts: 44 },
      { pos: 3, team: "Ліверпуль", played: 20, wins: 12, draws: 5, losses: 3, pts: 41 }
    ]
  },
  ucl: {
    name: "Ліга чемпіонів УЄФА",
    rows: [
      { pos: 1, team: "Реал Мадрид", played: 6, wins: 5, draws: 1, losses: 0, pts: 16 },
      { pos: 2, team: "Баварія", played: 6, wins: 5, draws: 0, losses: 1, pts: 15 },
      { pos: 3, team: "Інтер", played: 6, wins: 4, draws: 2, losses: 0, pts: 14 }
    ]
  },
  upl: {
    name: "Українська Прем'єр-ліга",
    rows: [
      { pos: 1, team: "Шахтар", played: 17, wins: 12, draws: 3, losses: 2, pts: 39 },
      { pos: 2, team: "Динамо", played: 17, wins: 11, draws: 4, losses: 2, pts: 37 },
      { pos: 3, team: "Кривбас", played: 17, wins: 10, draws: 3, losses: 4, pts: 33 }
    ]
  }
};

export function TournamentsPage() {
  const [leagueKey, setLeagueKey] = useState("epl");
  const current = LEAGUES[leagueKey];

  return (
    <section className="panel-card">
      <div className="panel-title-row">
        <h1>Турнірні таблиці</h1>
        <div className="presets-row" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={leagueKey === "epl" ? "btn-primary" : "preset-btn"}
            onClick={() => setLeagueKey("epl")}
          >
            АПЛ
          </button>
          <button
            type="button"
            className={leagueKey === "ucl" ? "btn-primary" : "preset-btn"}
            onClick={() => setLeagueKey("ucl")}
          >
            Ліга чемпіонів
          </button>
          <button
            type="button"
            className={leagueKey === "upl" ? "btn-primary" : "preset-btn"}
            onClick={() => setLeagueKey("upl")}
          >
            УПЛ
          </button>
        </div>
      </div>

      <h2>{current.name}</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Команда</th>
            <th>І</th>
            <th>В</th>
            <th>Н</th>
            <th>П</th>
            <th>Очки</th>
          </tr>
        </thead>
        <tbody>
          {current.rows.map((r) => (
            <tr key={r.team}>
              <td>{r.pos}</td>
              <td><strong>{r.team}</strong></td>
              <td>{r.played}</td>
              <td>{r.wins}</td>
              <td>{r.draws}</td>
              <td>{r.losses}</td>
              <td><strong>{r.pts}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}