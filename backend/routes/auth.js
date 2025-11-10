const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "secret123";

// signup
router.post("/signup", async (req,res)=>{
  try{
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({error:"Email and password required"});
    if (await User.findOne({email})) return res.status(400).json({error:"Email already in use"});
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({name, email, password:hash});
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// login
router.post("/login", async (req,res)=>{
  try{
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: "Invalid credentials" });
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// simple logout (client should discard token) - keep endpoint for parity
router.post('/logout', (req,res)=>{
  res.json({ ok:true });
});

// middleware to protect routes
function requireAuth(req,res,next){
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing token' });
  const token = auth.replace('Bearer ', '');
  try{
    const data = jwt.verify(token, JWT_SECRET);
    req.user = data;
    next();
  }catch(err){
    return res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = router;
module.exports.requireAuth = requireAuth;
