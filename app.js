import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import helmet from "helmet";
import bodyParser from "body-parser";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 4000;

const adapter = new JSONFile("db.json");
const db = new Low(adapter, { reports: [] });

await db.read();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'nonce-123'"],
        imgSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        reportUri: "/reporting",
      },
    },
  })
);

app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.json({ type: ["application/json", "application/reports+json"] }));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});
app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "dashboard.html"));
});
app.get("/evil", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "evil.html"));
});

app.post("/reporting", async (req, res) => {
  const reports = Array.isArray(req.body) ? req.body : [req.body];
  db.data.reports.push(
    ...reports.map((r) => ({
      time: new Date().toISOString(),
      ...r.body,
    }))
  );
  await db.write();
  console.log("CSP Report:", reports);
  res.sendStatus(204);
});

app.get("/api/reports", async (req, res) => {
  await db.read();
  res.json(db.data.reports);
});

app.listen(port, () => {
  console.log(`http://localhost:${port} でサーバー起動中`);
});

