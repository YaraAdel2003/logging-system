const express = require("express");
const protect = require("../middleware/auth");
const Application = require("../models/Application");
const Log = require("../models/Log");
const Developer = require("../models/Developer");
const DailyLogStat = require("../models/DailyLogStat");

const router = express.Router();

function getDayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

async function findOwnedApplication(name, developerId) {
  return Application.findOne({
    name,
    developer: developerId,
  });
}

router.get("/", protect, async (req, res) => {
  try {
    const apps = await Application.find({ developer: req.developer.id }).sort({
      createdAt: -1,
    });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", protect, async (req, res) => {
  try {
    const app = await Application.create({
      name: req.body.name,
      developer: req.developer.id,
    });

    res.status(201).json(app);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "App name already exists" });
    }

    res.status(500).json({ message: err.message });
  }
});

router.get("/:name", protect, async (req, res) => {
  try {
    const app = await findOwnedApplication(req.params.name, req.developer.id);

    if (!app) {
      return res.status(404).json({ message: "App not found" });
    }

    res.json(app);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/:name", protect, async (req, res) => {
  try {
    const app = await Application.findOneAndDelete({
      name: req.params.name,
      developer: req.developer.id,
    });

    if (!app) {
      return res.status(404).json({ message: "App not found" });
    }

    await Promise.all([
      Log.deleteMany({ application: app._id }),
      DailyLogStat.deleteMany({ application: app._id }),
    ]);

    res.json({ message: "App deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:name/logs", protect, async (req, res) => {
  try {
    const app = await findOwnedApplication(req.params.name, req.developer.id);

    if (!app) {
      return res.status(404).json({ message: "App not found" });
    }

    const {
      page = 1,
      limit = 10,
      level,
      message,
      sort = "recent",
    } = req.query;

    const filter = { application: app._id };

    if (level) {
      filter.level = level;
    }

    if (message) {
      filter.message = new RegExp(message, "i");
    }

    const sortObj = sort === "count" ? { count: -1, updatedAt: -1 } : { updatedAt: -1 };
    const numericLimit = Number(limit);
    const numericPage = Number(page);

    const total = await Log.countDocuments(filter);
    const logs = await Log.find(filter)
      .sort(sortObj)
      .skip((numericPage - 1) * numericLimit)
      .limit(numericLimit);

    res.json({
      logs,
      totalPages: Math.max(1, Math.ceil(total / numericLimit)),
      currentPage: numericPage,
      total,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:name/analytics", protect, async (req, res) => {
  try {
    const app = await findOwnedApplication(req.params.name, req.developer.id);

    if (!app) {
      return res.status(404).json({ message: "App not found" });
    }

    const [levelBreakdown, dailyTrend] = await Promise.all([
      Log.aggregate([
        { $match: { application: app._id } },
        {
          $group: {
            _id: "$level",
            count: { $sum: "$count" },
          },
        },
      ]),
      DailyLogStat.find({ application: app._id }).sort({ date: 1, level: 1 }),
    ]);

    const totals = { INFO: 0, WARN: 0, ERROR: 0 };

    for (const item of levelBreakdown) {
      totals[item._id] = item.count;
    }

    const trendMap = new Map();

    for (const stat of dailyTrend) {
      if (!trendMap.has(stat.date)) {
        trendMap.set(stat.date, {
          date: stat.date,
          INFO: 0,
          WARN: 0,
          ERROR: 0,
        });
      }

      trendMap.get(stat.date)[stat.level] = stat.count;
    }

    res.json({
      breakdown: [
        { name: "INFO", value: totals.INFO },
        { name: "WARN", value: totals.WARN },
        { name: "ERROR", value: totals.ERROR },
      ],
      trend: Array.from(trendMap.values()),
      totals,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/:name/logs", async (req, res) => {
  try {
    const { apiKey, message, level } = req.body;

    const developer = await Developer.findOne({ apiKey });

    if (!developer) {
      return res.status(401).json({ message: "Invalid API key" });
    }

    const app = await findOwnedApplication(req.params.name, developer._id);

    if (!app) {
      return res.status(404).json({ message: "App not found or not yours" });
    }

    const now = new Date();
    const log = await Log.findOneAndUpdate(
      { application: app._id, message, level },
      { $inc: { count: 1 }, $set: { updatedAt: now } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    await DailyLogStat.findOneAndUpdate(
      {
        application: app._id,
        level,
        date: getDayKey(now),
      },
      { $inc: { count: 1 } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
