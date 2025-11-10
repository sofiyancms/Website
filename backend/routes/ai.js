const express = require("express");
const router = express.Router();

// simple rule-based AI/chat endpoint
router.post('/ask', (req,res)=>{
  const { message } = req.body || {};
  if (!message) return res.json({ reply: "Send me a question or say hello!" });

  const m = message.toLowerCase();
  if (/hello|hi|hey/.test(m)) return res.json({ reply: "Hello! I'm your study assistant. Ask about tutorials, quizzes or commands like 'show tutorials'." });
  if (/tutorial/.test(m)) return res.json({ reply: "You can view tutorials in the Tutorials section. Want me to filter by language? Say: 'show tutorials javascript'" });
  if (/quiz|test/.test(m)) return res.json({ reply: "Choose a difficulty: easy, medium, or hard. I can fetch quizzes for you." });
  if (/help|how to|how do i/.test(m)) return res.json({ reply: "Try: 'show tutorials', 'start quiz easy', or 'explain closure'" });
  if (/closure/.test(m)) return res.json({ reply: "In JS, a closure is a function that remembers the variables from the place where it was defined even after that outer function has finished executing." });

  // fallback
  res.json({ reply: "Sorry, I don't know that yet. Try asking about tutorials, quizzes, or say 'hello'." });
});

module.exports = router;
