const { runRead } = require("../services/neo4j");
const demo = require("../demoData");

async function getWeaknessesHandler(req, res, { driver } = {}) {
  const userId = req.query.userId || "demo-user";

  const cypher = `
    MATCH (u:User {id: $userId})-[:HAS_WEAKNESS]->(w:Weakness)
    RETURN w.id AS id, w.skill AS skill, w.severity AS severity, w.badge AS badge, w.evidence AS evidence, w.practice AS practice
    ORDER BY
      CASE w.severity
        WHEN "High" THEN 1
        WHEN "Medium" THEN 2
        ELSE 3
      END
    LIMIT 6
  `;

  const result = await runRead(driver, cypher, { userId });

  if (result.demo) {
    return res.json({ weaknesses: demo.weaknesses });
  }

  const weaknesses = result.records.map((r) => ({
    id: r.get("id"),
    skill: r.get("skill"),
    severity: r.get("severity"),
    badge: r.get("badge"),
    evidence: r.get("evidence"),
    practice: r.get("practice")
  }));

  return res.json({ weaknesses });
}

async function getPastContestsHandler(req, res, { driver } = {}) {
  const userId = req.query.userId || "demo-user";

  const cypher = `
    MATCH (u:User {id: $userId})-[:PARTICIPATED]->(c:Contest)
    RETURN c.id AS id, c.title AS title, c.date AS date, c.topics AS topics, c.result AS result, c.notes AS notes
    ORDER BY c.date DESC
    LIMIT 10
  `;

  const result = await runRead(driver, cypher, { userId });
  if (result.demo) return res.json({ pastContests: demo.pastContests });

  const pastContests = result.records.map((r) => ({
    id: r.get("id"),
    title: r.get("title"),
    date: r.get("date"),
    topics: r.get("topics") || [],
    result: r.get("result"),
    notes: r.get("notes")
  }));

  return res.json({ pastContests });
}

async function getEventsHandler(req, res, { driver } = {}) {
  const city = req.query.city || "Pune";

  const cypher = `
    MATCH (e:Event {city: $city})
    RETURN e.id AS id, e.city AS city, e.title AS title, e.deadline AS deadline, e.topics AS topics, e.registerUrl AS registerUrl, e.difficulty AS difficulty
    ORDER BY e.deadline ASC
    LIMIT 20
  `;

  const result = await runRead(driver, cypher, { city });
  if (result.demo) return res.json({ events: demo.events });

  const events = result.records.map((r) => ({
    id: r.get("id"),
    city: r.get("city"),
    title: r.get("title"),
    deadline: r.get("deadline"),
    topics: r.get("topics") || [],
    registerUrl: r.get("registerUrl"),
    difficulty: r.get("difficulty")
  }));

  return res.json({ events });
}

module.exports = {
  getWeaknessesHandler,
  getPastContestsHandler,
  getEventsHandler
};

