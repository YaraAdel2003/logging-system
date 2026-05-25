const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true, // اسم كل app لازم يكون فريد في كل الـ database
    validate: {
      validator: (v) => !/\s/.test(v), // الـ regex ده بيرفض أي spaces
      message: "App name cannot contain spaces",
    },
  },
  developer: {
    type: mongoose.Schema.Types.ObjectId, // ده الـ ID بتاع الـ developer
    ref: "Developer", // بيربطه بالـ Developer model
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Application", applicationSchema);
