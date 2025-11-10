const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "secret123";

function requireAdmin(req,res,next){
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing token' });
  const token = auth.replace('Bearer ', '');
  try{
    const data = jwt.verify(token, JWT_SECRET);
    if (data.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
    req.user = data;
    next();
  }catch(err){
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// example admin route
router.get('/stats', requireAdmin, async (req,res)=>{
  try{
    const User = require('../models/User');
    const Tutorial = require('../models/Tutorial');
    const Quiz = require('../models/Quiz');
    const users = await User.countDocuments();
    const tutorials = await Tutorial.countDocuments();
    const quizzes = await Quiz.countDocuments();
    res.json({ users, tutorials, quizzes });
  }catch(err){
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
