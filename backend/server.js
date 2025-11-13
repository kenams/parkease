require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const socketIo = require('socket.io');
const http = require('http');
const helmet = require('helmet');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware de sécurité
app.use(helmet());
app.use(cors());
app.use(express.json());

// Route de test
app.get('/', (req, res) => {
    res.json({
        message: '🚗 ParkEase API is running!',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
    });
});

// Connexion MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/parkease';

if (process.env.NODE_ENV !== 'test') {
    mongoose.connect(MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
        .then(() => console.log('✅ Connecté à MongoDB Atlas'))
        .catch(err => console.error('❌ Erreur MongoDB:', err));
}

// Stocker io dans app pour l'utiliser dans les routes
app.set('io', io);

// Routes
app.use('/api/auth', require('./routes/auth'));

// WebSocket pour les mises à jour en temps réel
io.on('connection', (socket) => {
    console.log('🔌 User connected:', socket.id);

    socket.on('join-room', (userId) => {
        socket.join(userId);
        console.log(`User ${userId} joined room`);
    });

    socket.on('disconnect', () => {
        console.log('❌ User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 URL: http://localhost:${PORT}`);
});