const express = require("express");
const router = express.Router();

const MATCHES = [
  { id: 1, home: "Шахтар", away: "Динамо", score: "2 : 1", status: "Завершено", league: "УПЛ" },
  { id: 2, home: "Арсенал", away: "Манчестер Сіті", score: "0 : 0", status: "LIVE 64'", league: "АПЛ" },
  { id: 3, home: "Реал Мадрид", away: "Барселона", score: "3 : 0", status: "Завершено", league: "Ла Ліга" }
];

// JSON-дані
router.get("/", (req, res) => {
  res.json({ count: MATCHES.length, matches: MATCHES });
});

// Текстові дані (text/plain)
router.get("/summary", (req, res) => {
  const lines = MATCHES.map((m) => `[${m.league}] ${m.home} ${m.score} ${m.away} (${m.status})`);
  res.type("text/plain; charset=utf-8").send(lines.join("\n"));
});

module.exports = router;