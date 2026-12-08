import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const NEWS_ITEMS = [
  { id: 1, tag: "UCL", title: "Ліга чемпіонів: підсумки туру", text: "Тактичний розбір та найкращі голи тижня." },
  { id: 2, tag: "EPL", title: "АПЛ: боротьба за титул", text: "Аналіз шансів Арсенала та Манчестер Сіті." },
  { id: 3, tag: "УПЛ", title: "Класичне: Шахтар — Динамо", text: "Ключові моменти та статистика поєдинку." },
  { id: 4, tag: "TOP", title: "Бомбардири сезону", text: "Оновлений рейтинг результативності форвардів." }
];

export function HomePage() {
  const [matches, setMatches] = useState([]);
  const [votes, setVotes] = useState({});
  const [selected, setSelected] = useState("Гравець А");
  const [voteMsg, setVoteMsg] = useState("");

  useEffect(() => {
    fetch("/api/matches")
      .then((res) => res.json())
      .then((data) => setMatches(data.matches || []))
      .catch(() => {});

    fetch("/api/votes")
      .then((res) => res.json())
      .then((data) => setVotes(data.votes || {}))
      .catch(() => {});
  }, []);

  async function handleVote(e) {
    e.preventDefault();
    const res = await fetch("/api/votes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ player: selected })
    });
    const data = await res.json();
    if (res.ok) {
      setVotes(data.votes);
      setVoteMsg(data.message);
    }
  }

  return (
    <div className="home-layout">
      <section className="hero-banner">
        <h1>ТВІЙ ФУТБОЛ. ТВОЯ АНАЛІТИКА.</h1>
        <p>Огляди матчів, оперативні результати та статистика провідних ліг в одному порталі.</p>
        <Link to="/tournaments" className="btn-primary hero-btn">
          ДОСЛІДЖУВАТИ
        </Link>
      </section>

      <section>
        <h2>Останні новини та відеоогляди</h2>
        <div className="news-grid">
          {NEWS_ITEMS.map((item) => (
            <article key={item.id} className="news-card">
              <div className="news-thumb">{item.tag}</div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="panel-card">
          <div className="panel-title-row">
            <h2>Матч-центр (LIVE)</h2>
            <Link to="/matches" className="text-link">Коментарі →</Link>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Господарі</th>
                <th>Рахунок</th>
                <th>Гості</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((m) => (
                <tr key={m.id}>
                  <td>{m.home}</td>
                  <td><strong>{m.score}</strong></td>
                  <td>{m.away}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <aside className="sidebar-stack">
          <section className="panel-card">
            <h2>Голосування місяця</h2>
            <form onSubmit={handleVote}>
              <div className="radio-list">
                {["Гравець А", "Гравець Б", "Гравець В"].map((player) => (
                  <label key={player} className="radio-item">
                    <input
                      type="radio"
                      name="player"
                      value={player}
                      checked={selected === player}
                      onChange={() => setSelected(player)}
                    />
                    <span>
                      {player} {votes[player] !== undefined ? `(${votes[player]})` : ""}
                    </span>
                  </label>
                ))}
              </div>
              <button type="submit" className="btn-primary full-width">
                Голосувати
              </button>
            </form>
            {voteMsg && <p className="vote-msg">{voteMsg}</p>}
          </section>

          <section className="panel-card">
            <h2>Топ ліги</h2>
            <ol className="top-list">
              <li>Команда X — 45</li>
              <li>Команда Y — 42</li>
              <li>Команда Z — 39</li>
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}