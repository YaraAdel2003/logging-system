const mongoose = require("mongoose");

const logSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true,
  },
  level: {
    type: String,
    enum: ["INFO", "WARN", "ERROR"], // بس الـ 3 values دول مسموح بيهم
    required: true,
  },
  count: {
    type: Number,
    default: 1, // أول مرة يتعمل الـ log بيبدأ بـ 1
  },
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Application", // مربوط بالـ app
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now, // أول مرة اتسجل
  },
  updatedAt: {
    type: Date,
    default: Date.now, // آخر مرة اتكرر
  }
},
{ timestamps: true });
  // ← add as second argument to Schema;
  

module.exports = mongoose.model("Log", logSchema);
