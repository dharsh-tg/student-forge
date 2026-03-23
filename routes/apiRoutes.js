const { hindsightChat } = require("../services/hindsight");

async function chatHandler(req, res, { driver, openai }) {
  const { message, userId, city } = req.body || {};
  if (!message) return res.status(400).json({ error: "message is required" });

  try {
    const result = await hindsightChat({
      openai,
      driver,
      userId: userId || "demo-user",
      city: city || "Pune",
      message
    });
    return res.json(result);
  } catch (e) {
    return res.status(500).json({ error: "chat failed", details: String(e?.message || e) });
  }
}

async function registrationEventHandler(req, res, { driver }) {
  const { name, userId, eventId, resourceUrl, resourceTitle } = req.body || {};
  if (!name) return res.status(400).json({ error: "name is required" });

  // Persist in Neo4j when configured.
  if (driver && process.env.NEO4J_URI) {
    const attemptId = "a-" + Math.random().toString(16).slice(2);
    const session = driver.session();
    try {
      const q = `
        MERGE (u:User {id: $userId})
        MERGE (e:Event {id: $eventId})
        MERGE (a:RegistrationAttempt {id: $attemptId})
        SET a.name = $name,
            a.resourceUrl = $resourceUrl,
            a.resourceTitle = $resourceTitle,
            a.createdAt = datetime()
        MERGE (u)-[:ATTEMPTED_REGISTRATION]->(a)
        MERGE (a)-[:FOR_EVENT]->(e)
      `;
      await session.run(q, {
        userId: userId || "demo-user",
        eventId: eventId || "unknown-event",
        attemptId,
        name,
        resourceUrl: resourceUrl || null,
        resourceTitle: resourceTitle || null
      });
    } catch {
      // ignore write failures in demo mode
    } finally {
      await session.close();
    }
  }

  return res.json({ ok: true });
}

module.exports = {
  chatHandler,
  registrationEventHandler
};

