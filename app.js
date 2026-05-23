require('dotenv').config();
const express         = require('express');
const session         = require('express-session');
const MongoStore      = require('connect-mongo');
const cookieParser    = require('cookie-parser');
const cors            = require('cors');
const passport        = require('./config/passport');
const authRoutes      = require('./routes/authRoutes');
const protectedRoutes = require('./routes/protectedRoutes');

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// ── SESIÓN debe ir ANTES que passport ──────────────────────
app.use(session({
    secret:            process.env.SESSION_SECRET,
    resave:            false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl:       process.env.MONGO_URI,
        dbName:         'auth_system',
        collectionName: 'sessions',
        ttl:            24 * 60 * 60,
        autoRemove:     'native',
        touchAfter:     3 * 3600,
    }),
    cookie: {
        httpOnly: true,
        sameSite: 'Lax',
        secure:   process.env.NODE_ENV === 'production',
        maxAge:   24 * 60 * 60 * 1000,
    },
    name: 'sid',
}));

// ── PASSPORT debe ir DESPUÉS de session ───────────────────
app.use(passport.initialize());
app.use(passport.session());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1',      protectedRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

module.exports = app;