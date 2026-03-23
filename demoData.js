const weaknesses = [
  {
    id: "mcp",
    skill: "MCP / Tool Integration",
    severity: "High",
    badge: "bad",
    evidence: "Good ideas, but tools/context wiring breaks during hackathon builds.",
    practice: "Build 3 small tool-backed features (tool schema -> invocation -> verified output) in one sitting each."
  },
  {
    id: "sysdesign",
    skill: "System Design (Architecture & Tradeoffs)",
    severity: "Medium",
    badge: "warn",
    evidence: "Architecture is workable, but tradeoffs (latency, scale, failure modes) are missing.",
    practice: "Use a 1-page checklist: requirements -> components -> data flow -> bottlenecks -> failure handling."
  },
  {
    id: "db",
    skill: "Database Modeling (Schema & Relationships)",
    severity: "Medium",
    badge: "warn",
    evidence: "Data model evolves mid-build; relationships and indexes aren’t defined early.",
    practice: "Before coding: draft entities + relationships, then pick 3 Cypher queries you must support."
  }
];

const pastContests = [
  {
    id: "pc-1",
    title: "Hack Sprint • MCP Tool Prototype",
    date: "2025-09-14",
    topics: ["MCP", "Tooling", "Agents"],
    result: "Built working prototype (v1).",
    notes: "Good momentum, but tool contract/inputs weren’t validated early."
  },
  {
    id: "pc-2",
    title: "System Design Round • Failure Modes",
    date: "2025-12-02",
    topics: ["System Design", "Scalability", "Failure Handling"],
    result: "Good core architecture, missing edge-case handling.",
    notes: "Next time: write explicit failure scenarios + recovery steps."
  },
  {
    id: "pc-3",
    title: "Database Modeling Drill • Neo4j Schema",
    date: "2026-01-22",
    topics: ["Database Modeling", "Neo4j", "Indexes"],
    result: "Improving schema clarity.",
    notes: "Best results came after drafting entities/relations before coding."
  }
];

const events = [
  {
    id: "ev-1",
    city: "Pune",
    title: "Pune Hackathon: Tooling + Impact Apps",
    deadline: "2026-04-10",
    topics: ["MCP", "Backend APIs", "Web"],
    registerUrl: "https://example.com/register/pune-impact",
    difficulty: "Beginner-Friendly"
  },
  {
    id: "ev-2",
    city: "Pune",
    title: "City Contest: System Design Sprint",
    deadline: "2026-04-20",
    topics: ["System Design", "Tradeoffs", "APIs"],
    registerUrl: "https://example.com/register/pune-ds-sprint",
    difficulty: "Intermediate"
  },
  {
    id: "ev-3",
    city: "Delhi",
    title: "Delhi Hackathon: Database Modeling Challenge",
    deadline: "2026-04-18",
    topics: ["Database Modeling", "Neo4j", "Schema"],
    registerUrl: "https://example.com/register/delhi-smart-systems",
    difficulty: "Intermediate"
  },
  {
    id: "ev-4",
    city: "Bengaluru",
    title: "Bengaluru Contest: Integration Relay (MCP)",
    deadline: "2026-04-26",
    topics: ["MCP", "Agents", "API Integration"],
    registerUrl: "https://example.com/register/bengaluru-relay",
    difficulty: "Advanced"
  },
  {
    id: "ev-5",
    city: "Pune",
    title: "Pune Backend Hack: API Integration Lab",
    deadline: "2026-04-05",
    topics: ["MCP", "Backend APIs", "Testing"],
    registerUrl: "https://example.com/register/pune-api-lab",
    difficulty: "Beginner-Friendly"
  },
  {
    id: "ev-6",
    city: "Pune",
    title: "Database Deep Dive Day (Neo4j Schema + Indexes)",
    deadline: "2026-04-13",
    topics: ["Database Modeling", "Neo4j", "Indexes"],
    registerUrl: "https://example.com/register/pune-neo4j-ddd",
    difficulty: "Intermediate"
  },
  {
    id: "ev-7",
    city: "Delhi",
    title: "Smart Systems Hack: System Design + Tradeoffs",
    deadline: "2026-04-22",
    topics: ["System Design", "Tradeoffs", "Failure Handling"],
    registerUrl: "https://example.com/register/delhi-sys-tradeoffs",
    difficulty: "Intermediate"
  },
  {
    id: "ev-8",
    city: "Delhi",
    title: "Integration Sprint: MCP Tools for Real Workflows",
    deadline: "2026-04-09",
    topics: ["MCP", "Tooling", "Agents"],
    registerUrl: "https://example.com/register/delhi-mcp-workflows",
    difficulty: "Beginner-Friendly"
  },
  {
    id: "ev-9",
    city: "Hyderabad",
    title: "Hyderabad Hackathon: API + MCP Orchestration",
    deadline: "2026-04-16",
    topics: ["MCP", "Backend APIs", "Orchestration"],
    registerUrl: "https://example.com/register/hyd-mcp-orchestration",
    difficulty: "Intermediate"
  },
  {
    id: "ev-10",
    city: "Hyderabad",
    title: "Database Sprint: Schema Design for Product Apps",
    deadline: "2026-04-27",
    topics: ["Database Modeling", "Schema", "Relationships"],
    registerUrl: "https://example.com/register/hyd-db-schema",
    difficulty: "Advanced"
  },
  {
    id: "ev-11",
    city: "Bengaluru",
    title: "System Design Jam: Latency, Scale & Failure Modes",
    deadline: "2026-04-12",
    topics: ["System Design", "Scalability", "Failure Handling"],
    registerUrl: "https://example.com/register/bengaluru-sys-jam",
    difficulty: "Intermediate"
  }
];

module.exports = { weaknesses, pastContests, events };

