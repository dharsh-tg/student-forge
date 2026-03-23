const neo4j = require("neo4j-driver");

function createNeo4jDriver() {
  const uri = process.env.NEO4J_URI;
  const user = process.env.NEO4J_USER;
  const password = process.env.NEO4J_PASSWORD;

  // If Neo4j isn't configured, return a null driver (handlers will fall back).
  if (!uri || !user || !password) return null;

  return neo4j.driver(uri, neo4j.auth.basic(user, password), {
    maxConnectionPoolSize: 10
  });
}

async function runRead(driver, cypher, params) {
  if (!driver) return { demo: true, records: [] };
  const session = driver.session({ defaultAccessMode: neo4j.session.READ });
  try {
    const result = await session.run(cypher, params);
    return { demo: false, records: result.records };
  } finally {
    await session.close();
  }
}

async function runWrite(driver, cypher, params) {
  if (!driver) return { demo: true };
  const session = driver.session({ defaultAccessMode: neo4j.session.WRITE });
  try {
    await session.run(cypher, params);
    return { demo: false };
  } finally {
    await session.close();
  }
}

module.exports = {
  createNeo4jDriver,
  runRead,
  runWrite
};

