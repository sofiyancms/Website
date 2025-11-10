require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const authRoutes = require('./routes/auth');
const tutorialRoutes = require('./routes/tutorials');
const quizRoutes = require('./routes/quizzes');
const adminRoutes = require('./routes/admin');
const aiRoutes = require('./routes/ai');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || true }));
app.use(bodyParser.json());

// serve static frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('Mongo connect error:', err));

// routes
app.use('/api/auth', authRoutes);
app.use('/api/tutorials', tutorialRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

// seed sample data
app.get('/api/seed', async (req, res) => {
  try {
    const User = require('./models/User');
    const Tutorial = require('./models/Tutorial');
    const Quiz = require('./models/Quiz');
    const bcrypt = require('bcryptjs');

    if (!await User.findOne({ email: 'admin@example.com' })) {
      const hash = await bcrypt.hash('adminpass', 10);
      await User.create({ name: 'Admin', email: 'admin@example.com', password: hash, role: 'admin' });
    }

    if ((await Tutorial.countDocuments()) === 0) {
      await Tutorial.create({ title: 'HTML Basics', language: 'HTML', content: 'Tags, elements, structure...', level: 'beginner', videoUrl: 'https://www.youtube.com/watch?v=UB1O30fR-EE' });
      await Tutorial.create({ title: 'JS Functions', language: 'JavaScript', content: 'Functions, scope, closures...', level: 'intermediate', videoUrl: 'https://www.youtube.com/watch?v=GhbhD1HR5vk' });
      await Tutorial.create({ title: 'Python Loops', language: 'Python', content: 'For, while, iterators...', level: 'beginner', videoUrl: 'https://www.youtube.com/watch?v=6iF8Xb7Z3wQ' });
    }

    if ((await Quiz.countDocuments()) === 0) {
      await Quiz.create({
        question: 'What does HTML stand for?',
        options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlinks and Text Markup Language'],
        answer: 0,
        difficulty: 'easy',
        language: 'html'
      });

      await Quiz.create({
        question: 'Which method converts a JSON string to a JavaScript object?',
        options: ['JSON.parse()', 'JSON.stringify()', 'JSON.toObject()', 'JSON.convert()'],
        answer: 0,
        difficulty: 'medium',
        language: 'javascript'
      });

      await Quiz.create({
        question: 'What is a closure in JavaScript?',
        options: ['A function with preserved scope', 'A loop construct', 'A DOM element', 'A CSS property'],
        answer: 0,
        difficulty: 'hard',
        language: 'javascript'
      });

      // additional realistic questions
      await Quiz.create({
        question: 'Which tag is used for an ordered list in HTML?',
        options: ['<ol>', '<ul>', '<li>', '<list>'],
        answer: 0,
        difficulty: 'easy',
        language: 'html'
      });

      await Quiz.create({
        question: 'Which of these is a Python data type?',
        options: ['dictionary', 'arraylist', 'tuplelist', 'mapset'],
        answer: 0,
        difficulty: 'easy',
        language: 'python'
      });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
