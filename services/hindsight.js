const demo = require("../demoData");

function keywordWeaknessMatch(message, weaknesses) {
  const text = String(message || "").toLowerCase();
  const byId = new Map(weaknesses.map((w) => [w.id, w]));

  const hitMap = {
    mcp: ["mcp", "tool", "tools", "context", "agent", "integration", "function", "invocation"],
    sysdesign: [
      "system design",
      "architecture",
      "scalability",
      "microservices",
      "tradeoff",
      "tradeoffs",
      "failure",
      "latency",
      "diagram"
    ],
    db: ["database", "schema", "modeling", "model", "neo4j", "cypher", "indexes", "relationships"]
  };

  const hits = [];
  for (const [id, keys] of Object.entries(hitMap)) {
    if (keys.some((k) => text.includes(k))) hits.push(byId.get(id));
  }
  return hits.filter(Boolean);
}

function composeHeuristicResponse(message, city, weaknesses, events, pastContests) {
  const hits = keywordWeaknessMatch(message, weaknesses);
  const lines = [];
  const chips = [];

  if (hits.length) {
    const top = hits[0];
    lines.push(`Based on your past contest performance, your biggest leverage right now is **${top.skill}**.`);
    chips.push({ kind: "warn", text: `Weakness detected: ${top.skill} (${top.severity})` });
    lines.push(`Suggested focus: ${top.practice}`);
    lines.push("");
    lines.push("Why this applies (hindsight):");
    lines.push(`- ${top.evidence}`);
  } else {
    lines.push("I’ll use your past results to guide you. Tell me which hackathon skill you want to improve (MCP/tools, system design, database modeling), or ask for events in your city.");
  }

  const wantsEvent = /hackathon|contest|event/i.test(message || "");
  if (wantsEvent) {
    const cityEvents = events.filter((e) => e.city === city);
    const best = cityEvents.find((e) => {
      const evText = e.topics.join(" ").toLowerCase() + " " + e.title.toLowerCase();
      if (!hits.length) {
        return evText.includes("mcp") || evText.includes("system design") || evText.includes("database") || evText.includes("neo4j");
      }
      const topSkill = hits[0].skill.toLowerCase();
      if (topSkill.includes("mcp") && (evText.includes("mcp") || evText.includes("agent") || evText.includes("integration") || evText.includes("tool"))) return true;
      if (topSkill.includes("system design") && (evText.includes("system design") || evText.includes("tradeoff") || evText.includes("architecture") || evText.includes("api"))) return true;
      if (topSkill.includes("database") && (evText.includes("database") || evText.includes("neo4j") || evText.includes("schema") || evText.includes("cypher") || evText.includes("model"))) return true;
      return false;
    });
    if (best) {
      chips.push({ kind: "info", text: `Matching event: ${best.title}` });
      lines.push("");
      lines.push(`Upcoming in ${city}: **${best.title}**`);
      lines.push(`Deadline: ${new Date(best.deadline + "T00:00:00").toLocaleDateString()}. Topics: ${best.topics.join(", ")}.`);
      lines.push("Open the City Events panel to register.");
    }
  }

  // Add a hint from past contests if available.
  if (pastContests && pastContests.length) {
    lines.push("");
    const pc = pastContests[0];
    lines.push(`Last insight: In “${pc.title}”, you improved after a checklist. Reapply that strategy to your next session.`);
  }

  return { text: lines.join("\n"), chips };
}

async function hindsightChat({ openai, driver, userId, city, message }) {
  // If Neo4j is not configured, use demo.
  const weaknesses = await getWeaknesses(driver, userId);
  const pastContests = await getPastContests(driver, userId);
  const events = await getEvents(driver, city);

  if (!openai) {
    return composeHeuristicResponse(message, city, weaknesses, events, pastContests);
  }

  // GPT-style prompt with structured "hindsight" context.
  const topWeak = weaknesses[0];
  const relevantWeak = weaknesses.slice(0, 3);
  const context = {
    city,
    userWeaknesses: relevantWeak,
    recentPastContests: pastContests.slice(0, 3),
    upcomingEventsInCity: events.filter((e) => e.city === city).slice(0, 3)
  };

  const system = [
    "You are a Hindsight-based learning assistant.",
    "You always personalize your guidance using the provided context (past contests, detected weaknesses, and upcoming city events).",
    "Be specific, actionable, and short. Provide a recommended next step and explain why it applies (reference hindsight evidence)."
  ].join("\n");

  const user = [
    `User message: ${message}`,
    "Hindsight context (JSON):",
    JSON.stringify(context, null, 2)
  ].join("\n");

  const resp = await openai.chat.completions.create({
    model: process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    temperature: 0.4
  });

  const text = resp.choices?.[0]?.message?.content?.trim() || "I can help—what topic are you focusing on?";

  const chips = [];
  if (topWeak) chips.push({ kind: topWeak.severity === "High" ? "warn" : "info", text: `Focus area: ${topWeak.skill}` });

  return { text, chips };
}

async function getWeaknesses(driver, userId) {
  if (!driver) return demo.weaknesses;
  const session = driver.session();
  try {
    const q = `
      MATCH (u:User {id: $userId})-[:HAS_WEAKNESS]->(w:Weakness)
      RETURN w.id AS id, w.skill AS skill, w.severity AS severity, w.badge AS badge, w.evidence AS evidence, w.practice AS practice
      ORDER BY CASE w.severity WHEN "High" THEN 1 WHEN "Medium" THEN 2 ELSE 3 END
      LIMIT 6
    `;
    const result = await session.run(q, { userId });
    return result.records.map((r) => ({
      id: r.get("id"),
      skill: r.get("skill"),
      severity: r.get("severity"),
      badge: r.get("badge"),
      evidence: r.get("evidence"),
      practice: r.get("practice")
    }));
  } catch {
    return demo.weaknesses;
  } finally {
    await session.close();
  }
}

async function getPastContests(driver, userId) {
  if (!driver) return demo.pastContests;
  const session = driver.session();
  try {
    const q = `
      MATCH (u:User {id: $userId})-[:PARTICIPATED]->(c:Contest)
      RETURN c.id AS id, c.title AS title, c.date AS date, c.topics AS topics, c.result AS result, c.notes AS notes
      ORDER BY c.date DESC
      LIMIT 10
    `;
    const result = await session.run(q, { userId });
    return result.records.map((r) => ({
      id: r.get("id"),
      title: r.get("title"),
      date: r.get("date"),
      topics: r.get("topics") || [],
      result: r.get("result"),
      notes: r.get("notes")
    }));
  } catch {
    return demo.pastContests;
  } finally {
    await session.close();
  }
}

async function getEvents(driver, city) {
  if (!driver) return demo.events;
  const session = driver.session();
  try {
    const q = `
      MATCH (e:Event {city: $city})
      RETURN e.id AS id, e.city AS city, e.title AS title, e.deadline AS deadline, e.topics AS topics, e.registerUrl AS registerUrl, e.difficulty AS difficulty
      ORDER BY e.deadline ASC
      LIMIT 20
    `;
    const result = await session.run(q, { city });
    return result.records.map((r) => ({
      id: r.get("id"),
      city: r.get("city"),
      title: r.get("title"),
      deadline: r.get("deadline"),
      topics: r.get("topics") || [],
      registerUrl: r.get("registerUrl"),
      difficulty: r.get("difficulty")
    }));
  } catch {
    return demo.events;
  } finally {
    await session.close();
  }
}

module.exports = { hindsightChat };

