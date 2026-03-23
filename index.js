const path = require("path");
const fs = require("fs");
const express = require("express");
const helmet = require("helmet");
require("dotenv").config();

const { createNeo4jDriver } = require("./services/neo4j");
const { createOpenAIClient } = require("./services/openaiClient");
const { getWeaknessesHandler, getPastContestsHandler, getEventsHandler } = require("./routes/readRoutes");
const { chatHandler, registrationEventHandler } = require("./routes/apiRoutes");

const app = express();
app.use(helmet());
app.use(express.json({ limit: "1mb" }));

const frontendDist = path.join(__dirname, "..", "frontend", "dist");
const frontendRoot = path.join(__dirname, "..");
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
}

// Simple health check
app.get("/healthz", (_req, res) => res.json({ ok: true }));

app.get("/api/weaknesses", async (req, res) => {
  const driver = createNeo4jDriver();
  try {
    await getWeaknessesHandler(req, res, { driver });
  } finally {
    await driver?.close?.();
  }
});
app.get("/api/past-contests", async (req, res) => {
  const driver = createNeo4jDriver();
  try {
    await getPastContestsHandler(req, res, { driver });
  } finally {
    await driver?.close?.();
  }
});
app.get("/api/events", async (req, res) => {
  const driver = createNeo4jDriver();
  try {
    await getEventsHandler(req, res, { driver });
  } finally {
    await driver?.close?.();
  }
});

app.post("/api/chat", async (req, res) => {
  const driver = createNeo4jDriver();
  const openai = createOpenAIClient();
  try {
    await chatHandler(req, res, { driver, openai });
  } finally {
    await driver?.close?.();
  }
});

app.post("/api/registration-event", async (req, res) => {
  const driver = createNeo4jDriver();
  const openai = createOpenAIClient(); // not used now, but keeps signature consistent
  try {
    await registrationEventHandler(req, res, { driver, openai });
  } finally {
    await driver?.close?.();
  }
});

app.get("*", (_req, res) => {
  const distIndex = path.join(frontendDist, "index.html");
  if (fs.existsSync(distIndex)) return res.sendFile(distIndex);
  return res.sendFile(path.join(frontendRoot, "index.html"));
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running at http://localhost:${port}`);
});

