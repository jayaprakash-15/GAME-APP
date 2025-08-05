// server/index.js
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require("socket.io");
const passport = require('passport');
const session = require('express-session');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Check if the Stripe key is loaded before initializing Stripe
if (!process.env.STRIPE_SECRET_KEY) {
  console.error('Error: STRIPE_SECRET_KEY not found. Please check your .env file.');
  process.exit(1);
}
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);


// --- Mongoose Models ---
// User Model
const userSchema = new mongoose.Schema({
  googleId: { type: String, unique: true, sparse: true },
  email: { type: String, unique: true, sparse: true },
  password: { type: String, select: false },
  displayName: String,
  profilePhoto: String,
  isAdmin: { type: Boolean, default: false }
});
const User = mongoose.model('User', userSchema);

// Game Model
const gameSchema = new mongoose.Schema({
  title: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  imageUrl: { type: String },
  isAvailable: { type: Boolean, default: true },
});
const Game = mongoose.model('Game', gameSchema);

// Rental Model
const rentalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  game: { type: mongoose.Schema.Types.ObjectId, ref: 'Game', required: true },
  rentalDate: { type: Date, default: Date.now },
  isReturned: { type: Boolean, default: false }
});
const Rental = mongoose.model('Rental', rentalSchema);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] }
});
const PORT = process.env.PORT || 5000;

// --- Middleware ---
app.use(express.json());

// UPDATED: Dynamic CORS configuration for Vercel deployment
const corsOrigin = process.env.NODE_ENV === 'production' ? process.env.VERCEL_URL : "http://localhost:5173";
app.use(cors({ origin: corsOrigin, credentials: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'a-secret-key-for-your-session',
  resave: false,
  saveUninitialized: true,
  cookie: {
    maxAge: 30 * 24 * 60 * 60 * 1000
  }
}));
app.use(passport.initialize());
app.use(passport.session());

// Admin authentication middleware
const adminAuth = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(401).json({ error: 'Not authorized as an administrator' });
  }
  next();
};

// --- Database Connection and Seeding ---
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected successfully');
    const gameCount = await Game.countDocuments();
    if (gameCount === 0) {
      const sampleGames = [
        { title: 'The Witcher 3', description: 'An action role-playing game...', price: 5, imageUrl: 'https://placehold.co/300x200/f00/fff?text=Witcher' },
        { title: 'Cyberpunk 2077', description: 'An open-world, action-adventure story...', price: 7, imageUrl: 'https://placehold.co/300x200/00f/fff?text=Cyberpunk' },
        { title: 'Elden Ring', description: 'A dark fantasy action RPG...', price: 6, imageUrl: 'https://placehold.co/300x200/0f0/fff?text=EldenRing' },
        { title: 'God of War', description: 'A third-person action-adventure game...', price: 8, imageUrl: 'https://placehold.co/300x200/ff7f00/fff?text=GoW' },
        { title: 'Horizon Forbidden West', description: 'Explore a vast open world...', price: 9, imageUrl: 'https://placehold.co/300x200/9400d3/fff?text=Horizon' },
        { title: 'Red Dead Redemption 2', description: 'An epic tale of life in America’s unforgiving heartland...', price: 10, imageUrl: 'https://placehold.co/300x200/8b4513/fff?text=RDR2' },
        { title: 'Minecraft', description: 'A sandbox adventure game...', price: 4, imageUrl: 'https://placehold.co/300x200/008000/fff?text=Minecraft' },
        { title: 'Grand Theft Auto V', description: 'A fictional state of San Andreas...', price: 7, imageUrl: 'https://placehold.co/300x200/000/fff?text=GTAV' }
      ];
      await Game.insertMany(sampleGames);
      console.log('Sample games added to the database.');
    }
  })
  .catch(err => console.log('MongoDB connection error:', err));


// --- Passport.js Configuration ---
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    // UPDATED: Dynamic callback URL for Vercel
    callbackURL: process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}/auth/google/callback` : '/auth/google/callback'
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ googleId: profile.id });
      if (!user) {
        user = new User({
          googleId: profile.id,
          displayName: profile.displayName,
          email: profile.emails[0].value,
          profilePhoto: profile.photos[0].value
        });
        await user.save();
      }
      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }
));

// Local Strategy for email/password login
passport.use(new LocalStrategy({ usernameField: 'email' },
  async (email, password, done) => {
    try {
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return done(null, false, { message: 'Incorrect email.' });
      }
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return done(null, false, { message: 'Incorrect password.' });
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
    }
});


// --- Authentication Routes ---
app.get('/auth/google', passport.authenticate('google', {
  scope: ['profile', 'email']
}));

app.get('/auth/google/callback', passport.authenticate('google', {
  // UPDATED: Redirect to Vercel URL
  failureRedirect: process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}/login` : 'http://localhost:5173/login'
}), (req, res) => {
  // UPDATED: Redirect to Vercel URL
  res.redirect(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}/profile` : 'http://localhost:5173/profile');
});

app.post('/auth/local/register', async (req, res) => {
  const { email, password, displayName } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(409).json({ error: 'Email already in use.' });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    user = new User({
      email,
      displayName,
      password: hashedPassword
    });
    await user.save();
    req.login(user, (err) => {
      if (err) return res.status(500).json({ error: 'Error logging in new user.' });
      res.status(201).json({ message: 'User registered and logged in.' });
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

app.post('/auth/local/login', passport.authenticate('local', {
  // UPDATED: Redirect to Vercel URL
  failureRedirect: process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}/login?error=true` : 'http://localhost:5173/login?error=true'
}), (req, res) => {
  res.status(200).json({ message: 'Logged in successfully.', user: req.user });
});

app.get('/auth/logout', (req, res) => {
  req.logout((err) => {
    if (err) { return res.send('Error logging out'); }
    res.redirect(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}/` : 'http://localhost:5173/');
  });
});

app.get('/api/current_user', (req, res) => {
  res.send(req.user || null);
});

// Check if user is an admin
app.get('/api/admin/check', (req, res) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(401).send({ isAdmin: false });
  }
  res.send({ isAdmin: true });
});


// --- API Routes ---
// Get all games with search and category filtering
app.get('/api/games', async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = {};

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    if (category === 'free') {
      query.price = { $lt: 5 };
    } else if (category === 'popular') {
      query.price = { $gte: 5 };
    }
    
    const games = await Game.find(query);
    res.json(games);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch games' });
  }
});

// Create a new game
app.post('/api/games', adminAuth, async (req, res) => {
  const { title, description, price, imageUrl } = req.body;
  try {
    const newGame = new Game({ title, description, price, imageUrl });
    await newGame.save();
    res.status(201).json(newGame);
  } catch (err) {
    res.status(400).json({ error: 'Failed to create game' });
  }
});

// Update an existing game by ID
app.put('/api/games/:id', adminAuth, async (req, res) => {
  try {
    const game = await Game.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    res.json(game);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update game' });
  }
});

// Delete a game by ID
app.delete('/api/games/:id', adminAuth, async (req, res) => {
  try {
    const game = await Game.findByIdAndDelete(req.params.id);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    res.status(200).json({ message: 'Game deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete game' });
  }
});

// Get a single game by ID
app.get('/api/games/:id', async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch game' });
  }
});

app.get('/api/rentals', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  try {
    const rentals = await Rental.find({ user: req.user.id }).populate('game');
    res.json(rentals);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch rentals' });
  }
});

// Return a rented game
app.put('/api/rentals/:id/return', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  try {
    const rental = await Rental.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { isReturned: true },
      { new: true }
    );
    if (!rental) {
      return res.status(404).json({ error: 'Rental record not found' });
    }
    res.json(rental);
  } catch (err) {
    res.status(500).json({ error: 'Failed to return game' });
  }
});


// --- Stripe Payment Routes ---
app.post('/api/create-payment-intent', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const { gameId } = req.body;
  const game = await Game.findById(gameId);

  if (!game || !game.price) {
    return res.status(404).json({ error: 'Game not found or price is invalid' });
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(game.price * 100),
    currency: 'usd'
  });

  res.send({ clientSecret: paymentIntent.client_secret });
});

app.post('/api/rent', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const { gameId } = req.body;
  try {
    const rental = new Rental({
      user: req.user.id,
      game: gameId,
    });
    await rental.save();
    res.status(200).json({ message: 'Game rented successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create rental record' });
  }
});


// --- Socket.IO Game Logic ---
const activeGames = {};
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on('join-game', (gameId) => {
    if (!activeGames[gameId]) {
      activeGames[gameId] = { board: Array(9).fill(null), players: [], turn: 'X', winner: null };
    }
    const game = activeGames[gameId];
    if (game.players.length < 2 && !game.players.includes(socket.id)) {
      game.players.push(socket.id);
      socket.join(gameId);
      io.to(gameId).emit('update-game', game);
      if (game.players.length === 2) {
        io.to(gameId).emit('game-start', game.players);
      }
    }
  });

  socket.on('make-move', ({ gameId, index, player }) => {
    const game = activeGames[gameId];
    if (game && game.turn === player && !game.board[index] && !game.winner) {
      game.board[index] = player;
      const winner = checkWinner(game.board);
      if (winner) {
        game.winner = winner;
      } else if (game.board.every(cell => cell !== null)) {
        game.winner = 'draw';
      }
      game.turn = game.turn === 'X' ? 'O' : 'X';
      io.to(gameId).emit('update-game', game);
    }
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

const checkWinner = (board) => {
  const winningCombos = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  for (const combo of winningCombos) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
};

// --- Server Start ---
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});