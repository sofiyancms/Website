const express = require("express");
const router = express.Router();
const Quiz = require("../models/Quiz");
const { requireAuth } = require("./auth");

// list with optional difficulty query
router.get("/", async (req,res)=>{
  const { difficulty } = req.query;
  const filter = {};
  if (difficulty) filter.difficulty = difficulty;
  const quizzes = await Quiz.find(filter).sort({ createdAt: -1 });
  res.json(quizzes);
});

// get one
router.get("/:id", async (req,res)=>{
  const q = await Quiz.findById(req.params.id);
  if (!q) return res.status(404).json({ error: 'Not found' });
  res.json(q);
});

// create (protected)
router.post("/", requireAuth, async (req,res)=>{
  try{
    const quiz = new Quiz(req.body);
    await quiz.save();
    res.json(quiz);
  }catch(err){
    res.status(400).json({ error: err.message });
  }
});

// update (protected)
router.put("/:id", requireAuth, async (req,res)=>{
  const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(quiz);
});

// delete (protected)
router.delete("/:id", requireAuth, async (req,res)=>{
  await Quiz.findByIdAndDelete(req.params.id);
  res.json({ message: "Quiz deleted" });
});

module.exports = router;
