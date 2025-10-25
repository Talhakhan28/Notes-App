import express from 'express';
import bcrypt from 'bcrypt';
import User from '../models/user.js';

const router = express.Router();

// Register Page
router.get('/register', (req, res) => {
  res.render('register', { message: req.flash('message') });
});

// Register User
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) {
      req.flash('message', 'Email already registered!');
      return res.redirect('/auth/register');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await new User({ name, email, password: hashedPassword }).save();

    req.flash('message', 'Registration successful! Please login.');
    res.redirect('/auth/login');
  } catch (err) {
    console.error(err);
    res.send('Error during registration');
  }
});

// Login Page
router.get('/login', (req, res) => {
  res.render('login', { message: req.flash('message') });
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      req.flash('message', 'No user found with this email.');
      return res.redirect('/auth/login');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      req.flash('message', 'Invalid password.');
      return res.redirect('/auth/login');
    }

    req.session.user = user;
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.send('Error during login');
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/auth/login'));
});

export default router;
