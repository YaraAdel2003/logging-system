const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid"); // بيعمل random unique string

const developerSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true, // مينفعش يتكرر
  },
  password: {
    type: String,
    required: true,
  },
  apiKey: {
    type: String,
    default: uuidv4, // بيتعمل تلقائي لما Developer يتسجل
    unique: true,
  },
});

module.exports = mongoose.model("Developer", developerSchema);
