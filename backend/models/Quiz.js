const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String }],
  // store answer as index of options array
  answer: { type: Number, required: true },
  difficulty: { type: String, enum: ["easy","medium","hard"], default: "easy" },
  language: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Quiz", quizSchema);
