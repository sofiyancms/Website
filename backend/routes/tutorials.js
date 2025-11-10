const express = require("express");
const router = express.Router();
const Tutorial = require("../models/Tutorial");
const { requireAuth } = require("./auth");

// get all tutorials
router.get("/", async (req,res)=>{
  const tutorials = await Tutorial.find().sort({ createdAt: -1 });
  res.json(tutorials);
});

// get one
router.get("/:id", async (req,res)=>{
  const t = await Tutorial.findById(req.params.id);
  if (!t) return res.status(404).json({ error: 'Not found' });
  res.json(t);
});

// create (protected)
router.post("/", requireAuth, async (req,res)=>{
  try{
    const tutorial = new Tutorial(req.body);
    await tutorial.save();
    res.json(tutorial);
  }catch(err){
    res.status(400).json({ error: err.message });
  }
});

// update (protected)
router.put("/:id", requireAuth, async (req,res)=>{
  const tutorial = await Tutorial.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(tutorial);
});

// delete (protected)
router.delete("/:id", requireAuth, async (req,res)=>{
  await Tutorial.findByIdAndDelete(req.params.id);
  res.json({ message: "Tutorial deleted" });
});

module.exports = router;
