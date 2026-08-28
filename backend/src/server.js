require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const stakeRoutes = require("./routes/stakeRoutes");
const statsRoutes = require("./routes/statsRoutes");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());

// Health
app.get("/health", (req, res) => res.json({ ok: true, service: "mgt-backend", timestamp: new Date().toISOString() }));

// Routes
app.use("/api/stakes", stakeRoutes);
app.use("/api/stats", statsRoutes);

// 404
app.use((req, res) => res.status(404).json({ error: "Not found" }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Internal error" });
});

async function start() {
  try {
    if (process.env.MONGODB_URI) {
      await connectDB();
    } else {
      console.warn("⚠️ MONGODB_URI not set — running without DB (stats will be limited)");
    }
    app.listen(PORT, () => console.log(`🚀 MGT Backend listening on http://localhost:${PORT}`));
  } catch (e) {
    console.error("Failed to start:", e);
    process.exit(1);
  }
}

if (require.main === module) start();

module.exports = app;
