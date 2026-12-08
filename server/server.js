const express = require("express");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const fs = require("fs");
const path = require("path");
const React = require("react");
const { renderToString } = require("react-dom/server");

const swaggerDocument = require("./swagger.json");
const matchesApi = require("./routes/matches");
const commentsApi = require("./routes/comments");
const votesApi = require("./routes/votes");

const app = express();
const PORT = 3000;

const DATA_DIR = path.join(__dirname, "data");
const COMMENTS_FILE = path.join(DATA_DIR, "comments.txt");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const CLIENT_DIST = path.join(__dirname, "../client/dist");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(COMMENTS_FILE)) {
  fs.writeFileSync(
    COMMENTS_FILE,
    [
      "Назар (Шахтар) | Чудовий перший тайм, високий темп!",
      "Олена (Динамо) | Стандарти сьогодні вирішили долю матчу.",
      "Максим (Нейтральний) | Атмосфера на стадіоні неймовірна.",
      "Ігор (Шахтар) | Контратака на 81-й хвилині — шедевр."
    ].join("\n") + "\n",
    "utf8"
  );
}
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), "utf8");
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(cors());

function isNightMode(req) {
  if (req.cookies.fh_theme === "dark") return true;
  if (req.cookies.fh_theme === "light") return false;
  const hour = new Date().getHours();
  return hour >= 20 || hour < 7;
}

// REST API, Auth/Theme API та Swagger
app.use("/api/matches", matchesApi);
app.use("/api/comments", commentsApi);
app.use("/api/votes", votesApi);

app.get("/api/auth/me", (req, res) => {
  res.json({
    user: req.cookies.fh_user || null,
    theme: isNightMode(req) ? "dark" : "light"
  });
});

app.post("/api/theme", (req, res) => {
  const nextTheme = req.body.theme === "dark" ? "dark" : "light";
  res.cookie("fh_theme", nextTheme, { maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({ theme: nextTheme });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Статика для SSR-сторінок та зібраного React-додатка
app.use("/css", express.static(path.join(__dirname, "../frontend/css")));
app.use(express.static(CLIENT_DIST));

function readUsers() {
  return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

function readComments() {
  const raw = fs.readFileSync(COMMENTS_FILE, "utf8").trim();
  if (!raw) return [];
  return raw.split("\n").map((line) => {
    const [authorPart, ...textParts] = line.split(" | ");
    return { author: authorPart, text: textParts.join(" | ") };
  });
}

function renderPage({ title, activeNav, req, reactContent }) {
  const night = isNightMode(req);
  const currentUser = req.cookies.fh_user || null;
  const h = React.createElement;

  const headerEl = h(
    "header",
    { id: "main-header" },
    h(
      "div",
      { className: "header-inner" },
      h("a", { href: "/", className: "brand" }, h("span", null, "⚽ FOOTBALL HUB")),
      h(
        "nav",
        { "aria-label": "Головна навігація" },
        h(
          "ul",
          { className: "nav-list" },
          h("li", null, h("a", { href: "/" }, "Головна")),
          h("li", null, h("a", { href: "/matches" }, "Матчі та API")),
          h("li", null, h("a", { href: "/tournaments" }, "Турніри")),
          h("li", null, h("a", { href: "/weather" }, "Погода (Лаб 4)")),
          h(
            "li",
            null,
            h(
              "a",
              { href: "/auth", "aria-current": activeNav === "auth" ? "page" : undefined },
              currentUser ? `Кабінет (${currentUser})` : "Увійти"
            )
          )
        )
      ),
      h(
        "form",
        { action: "/theme", method: "POST" },
        h("input", { type: "hidden", name: "nextTheme", value: night ? "light" : "dark" }),
        h(
          "button",
          { type: "submit", className: "btn-primary", style: { padding: "6px 12px" } },
          night ? "☀️ Денна тема" : "🌙 Нічна тема"
        )
      )
    )
  );

  const appMarkup = renderToString(
    h(
      React.Fragment,
      null,
      headerEl,
      h("main", { className: "container", style: { marginTop: "24px" } }, reactContent),
      h("footer", { id: "main-footer" }, h("p", null, "© 2026 FOOTBALL HUB"))
    )
  );

  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="stylesheet" href="/css/styles.css">
</head>
<body class="${night ? "night-theme" : ""}">
  ${appMarkup}
</body>
</html>`;
}

app.post("/theme", (req, res) => {
  const nextTheme = req.body.nextTheme === "dark" ? "dark" : "light";
  res.cookie("fh_theme", nextTheme, { maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.redirect(req.get("Referer") || "/auth");
});

app.get("/ssr/matches", (req, res) => {
  const h = React.createElement;
  const allComments = readComments().reverse();
  const perPage = 3;
  const totalPages = Math.max(1, Math.ceil(allComments.length / perPage));
  const currentPage = Math.min(Math.max(1, parseInt(req.query.page, 10) || 1), totalPages);
  const pageComments = allComments.slice((currentPage - 1) * perPage, currentPage * perPage);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  const content = h(
    "section",
    { className: "card" },
    h("h1", null, `Коментарі (SSR, сторінка ${currentPage} із ${totalPages})`),
    h(
      "ul",
      { style: { paddingLeft: "20px" } },
      pageComments.map((item, idx) =>
        h("li", { key: idx, style: { marginBottom: "10px" } }, h("strong", null, item.author + ": "), item.text)
      )
    ),
    h(
      "div",
      { className: "pagination" },
      pageNumbers.map((num) =>
        h(
          "a",
          {
            key: num,
            href: `/ssr/matches?page=${num}`,
            className: num === currentPage ? "page-link active" : "page-link"
          },
          String(num)
        )
      )
    )
  );

  res.send(renderPage({ title: "FOOTBALL HUB — Коментарі (SSR)", activeNav: "matches", req, reactContent: content }));
});

app.get("/auth", (req, res) => {
  const h = React.createElement;
  const user = req.cookies.fh_user;
  const msg = req.query.msg || "";

  const content = user
    ? h(
        "section",
        { className: "card", style: { maxWidth: "520px", margin: "0 auto" } },
        h("h1", null, `Вітаємо, ${user}!`),
        h("p", null, "Ви авторизовані через HTTP-cookie на локальному сервері."),
        h(
          "div",
          { style: { display: "flex", gap: "12px", marginTop: "16px" } },
          h("a", { href: "/", className: "btn-primary" }, "На головну"),
          h(
            "form",
            { action: "/auth/logout", method: "POST" },
            h("button", { type: "submit", className: "btn-primary", style: { backgroundColor: "#dc2626" } }, "Вийти")
          )
        )
      )
    : h(
        "div",
        {
          style: {
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "20px",
            alignItems: "stretch"
          }
        },
        h(
          "section",
          { className: "card" },
          h("h1", null, "Вхід у кабінет"),
          msg && h("p", { style: { color: "#dc2626", fontWeight: 700 } }, msg),
          h(
            "form",
            { action: "/auth/login", method: "POST" },
            h("div", { className: "form-group" }, h("label", { htmlFor: "login-email" }, "Email"), h("input", { type: "email", id: "login-email", name: "email", required: true })),
            h("div", { className: "form-group" }, h("label", { htmlFor: "login-pass" }, "Пароль"), h("input", { type: "password", id: "login-pass", name: "password", required: true })),
            h("button", { type: "submit", className: "btn-primary" }, "Увійти")
          )
        ),
        h(
          "section",
          { className: "card" },
          h("h1", null, "Реєстрація"),
          h(
            "form",
            { action: "/auth/register", method: "POST" },
            h("div", { className: "form-group" }, h("label", { htmlFor: "reg-email" }, "Email"), h("input", { type: "email", id: "reg-email", name: "email", required: true })),
            h("div", { className: "form-group" }, h("label", { htmlFor: "reg-pass" }, "Пароль"), h("input", { type: "password", id: "reg-pass", name: "password", required: true })),
            h("button", { type: "submit", className: "btn-primary" }, "Зареєструватися")
          )
        )
      );

  res.send(renderPage({ title: "FOOTBALL HUB — Авторизація", activeNav: "auth", req, reactContent: content }));
});

app.post("/auth/register", async (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();
  const password = req.body.password || "";
  const users = readUsers();

  if (users.some((u) => u.email === email)) {
    return res.redirect("/auth?msg=" + encodeURIComponent("Користувач із таким email вже існує."));
  }

  const passwordHash = await bcrypt.hash(password, 10);
  users.push({ email, passwordHash });
  writeUsers(users);

  res.cookie("fh_user", email, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
  res.redirect("/auth");
});

app.post("/auth/login", async (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();
  const password = req.body.password || "";
  const users = readUsers();

  const found = users.find((u) => u.email === email);
  if (!found || !(await bcrypt.compare(password, found.passwordHash))) {
    return res.redirect("/auth?msg=" + encodeURIComponent("Невірний email або пароль."));
  }

  res.cookie("fh_user", email, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
  res.redirect("/auth");
});

app.post("/auth/logout", (req, res) => {
  res.clearCookie("fh_user");
  res.redirect("/auth");
});

app.use((req, res) => {
  res.sendFile(path.join(CLIENT_DIST, "index.html"));
});

app.listen(PORT, () => {
  console.log(`FOOTBALL HUB running at http://localhost:${PORT}`);
});