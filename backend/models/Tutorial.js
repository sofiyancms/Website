const mongoose = require("mongoose");

const tutorialSchema = new mongoose.Schema({
  title: { type: String, required: true },
  language: String,
  content: String,
  level: { type: String, enum: ['beginner','intermediate','advanced'], default: 'beginner' },
  videoUrl: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Tutorial", tutorialSchema);
