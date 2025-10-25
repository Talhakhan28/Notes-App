import express from 'express';
import Note from '../models/notes.js';

const router = express.Router();

function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/auth/login');
}

// Show all notes
router.get('/', isAuthenticated, async (req, res) => {
  const notes = await Note.find({ user: req.session.user._id });
  res.render('notes', { notes, user: req.session.user });
});

// Add new note
router.get('/add', isAuthenticated, (req, res) => {
  res.render('addNote', { user: req.session.user });
});

router.post('/add', isAuthenticated, async (req, res) => {
  const { title, content } = req.body;
  await new Note({ title, content, user: req.session.user._id }).save();
  res.redirect('/notes');
});

// Edit note
router.get('/edit/:id', isAuthenticated, async (req, res) => {
  const note = await Note.findById(req.params.id);
  res.render('editNote', { note, user: req.session.user });
});

router.post('/edit/:id', isAuthenticated, async (req, res) => {
  const { title, content } = req.body;
  await Note.findByIdAndUpdate(req.params.id, { title, content });
  res.redirect('/notes');
});

// Delete
router.get('/delete/:id', isAuthenticated, async (req, res) => {
  await Note.findByIdAndDelete(req.params.id);
  res.redirect('/notes');
});

export default router;
