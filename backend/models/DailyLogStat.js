const mongoose = require("mongoose");

const dailyLogStatSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    level: {
      type: String,
      enum: ["INFO", "WARN", "ERROR"],
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    count: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

dailyLogStatSchema.index(
  { application: 1, level: 1, date: 1 },
  { unique: true },
);

module.exports = mongoose.model("DailyLogStat", dailyLogStatSchema);
