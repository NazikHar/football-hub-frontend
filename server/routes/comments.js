const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();

const COMMENTS_FILE = path.join(__dirname, "../data/comments.txt");

function readComments() {
  if (!fs.existsSync(COMMENTS_FILE)) return [];
  const raw = fs.readFileSync(COMMENTS_FILE, "utf8").trim();
  if (!raw) return [];
  return raw
    .split("\n")
    .map((line, index) => {
      const [author, ...rest] = line.split(" | ");
      return { id: index + 1, author, text: rest.join(" | ") };
    })
    .reverse();
}

// JSON: порційне завантаження (?offset=0&limit=3)
router.get("/", (req, res) => {
  const all = readComments();
  const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 3);
  const items = all.slice(offset, offset + limit);

  res.json({
    total: all.length,
    offset,
    limit,
    hasMore: offset + limit < all.length,
    comments: items
  });
});

// Частина веб-сторінки: шматок HTML-розмітки (вимога Лаб 6)
router.get("/html", (req, res) => {
  const all = readComments();
  const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 3);
  const items = all.slice(offset, offset + limit);

  const htmlChunk = items
    .map((c) => `<li class="comment-item"><strong>${c.author}:</strong> ${c.text}</li>`)
    .join("");

  res.type("text/html; charset=utf-8").send(htmlChunk || "<li>Коментарів більше немає</li>");
});

// Додавання нового коментаря
router.post("/", (req, res) => {
  const author = String(req.body.author || "Гість").replace(/[\r\n|]/g, " ").trim();
  const text = String(req.body.text || "").replace(/[\r\n|]/g, " ").trim();

  if (!text) {
    return res.status(400).json({ error: "Текст коментаря не може бути порожнім." });
  }

  fs.appendFileSync(COMMENTS_FILE, `${author} | ${text}\n`, "utf8");
  res.status(201).json({ author, text });
});

module.exports = router;