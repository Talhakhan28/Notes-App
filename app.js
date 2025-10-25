import express from 'express';
import session from 'express-session';
import flash from 'connect-flash';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoute.js';
import noteRoutes from './routes/notesRoute.js';
import path from 'path';

dotenv.config();
const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

// Session setup
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'secretkey',
    resave: false,
    saveUninitialized: false,
  })
);
app.use(flash());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch((err) => console.log(err));

// Routes
app.use('/auth', authRoutes);
app.use('/notes', noteRoutes);

// Dashboard route
app.get('/', (req, res) => {
  if (!req.session.user) return res.redirect('/auth/login');
  res.render('dashboard', { user: req.session.user });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
