import { useEffect, useState } from "react";

export function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [comments, setComments] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadComments(offset = 0, append = false) {
    setLoading(true);
    try {
      const res = await fetch(`/api/comments?offset=${offset}&limit=3`);
      const data = await res.json();
      setComments((prev) => (append ? [...prev, ...data.comments] : data.comments));
      setHasMore(data.hasMore);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/matches")
      .then((res) => res.json())
      .then((data) => setMatches(data.matches || []));
    loadComments(0, false);
  }, []);

  async function handleAddComment(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: author || "Гість", text })
    });
    if (res.ok) {
      setText("");
      loadComments(0, false);
    }
  }

  return (
    <section className="weather-panel">
      <h1>Матч-центр (AJAX + REST API)</h1>
      <ul>
        {matches.map((m) => (
          <li key={m.id}>
            <strong>[{m.league}]</strong> {m.home} {m.score} {m.away} — <em>{m.status}</em>
          </li>
        ))}
      </ul>

      <h2>Коментарі вболівальників</h2>
      <form onSubmit={handleAddComment} className="search-form">
        <input
          type="text"
          placeholder="Ваше ім’я"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <input
          type="text"
          placeholder="Напишіть коментар..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary">Надіслати</button>
      </form>

      <ul>
        {comments.map((c) => (
          <li key={c.id}>
            <strong>{c.author}:</strong> {c.text}
          </li>
        ))}
      </ul>

      {hasMore && (
        <button
          type="button"
          className="btn-secondary"
          disabled={loading}
          onClick={() => loadComments(comments.length, true)}
        >
          {loading ? "Завантаження..." : "Завантажити ще коментарі"}
        </button>
      )}
    </section>
  );
}