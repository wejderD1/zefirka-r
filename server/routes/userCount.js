const Router = require("express");
const { readJson, writeJson } = require("../data/store");

const router = new Router();
const STATS_FILE = "stats.json";

function getStats() {
  return readJson(STATS_FILE, { visits: 34 });
}

router.get("/user-count", (req, res) => {
  const stats = getStats();
  res.json(stats.visits);
});

router.post("/user-count", (req, res) => {
  const stats = getStats();
  stats.visits = (Number(stats.visits) || 0) + 1;
  writeJson(STATS_FILE, stats);
  res.json(stats.visits);
});

module.exports = router;
