const express = require("express");
const router = express.Router();

const votes = {
  "Гравець А": 12,
  "Гравець Б": 9,
  "Гравець В": 7
};

router.get("/", (req, res) => {
  res.json({ votes });
});

router.post("/", (req, res) => {
  const player = req.body.player;
  if (!player || !(player in votes)) {
    return res.status(400).json({ error: "Оберіть коректного гравця." });
  }
  votes[player] += 1;
  res.json({ message: `Голос за «${player}» зараховано!`, votes });
});

module.exports = router;