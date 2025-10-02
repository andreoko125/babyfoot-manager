const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Pool } = require('pg');

const app = express(); // creates the main web app and handles all the routes
const server = http.createServer(app); // wrapping app into a real server
const io = new Server(server, { cors: { origin: '*' } }); // initializes socket.io

app.use(cors()); // allow frontend to communicate with the server
app.use(bodyParser.json()); // allow express to read incoming JSON 
app.use(express.static('public')); // serve static files from public

// SQL connection
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'babyfoot',
    password: 'andreo',
    port: 5432,
}); 

const chatMessagesHistory = []; // in-memory chat history

// --- Functions ---
async function broadcastMatches() {
    try {
        const result = await pool.query("SELECT * FROM matches ORDER BY created_at DESC");
        const count = await pool.query("SELECT COUNT(*) FROM matches WHERE status <> 'finished'");
        io.emit('matches:update', {
            matches: result.rows,
            unfinishedCount: parseInt(count.rows[0].count, 10),
        });
    } catch (err) {
        console.error('broadcast error', err);
    }
}

// --- API Endpoints ---
// List matches
app.get('/api/matches', async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM matches ORDER BY created_at DESC");
        const count = await pool.query("SELECT COUNT(*) FROM matches WHERE status <> 'finished'");
        res.json({
            matches: result.rows,
            unfinishedCount: parseInt(count.rows[0].count, 10),
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create a match
app.post('/api/matches', async (req, res) => {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: 'A title is required' });

    try {
        const insert = await pool.query('INSERT INTO matches (title) VALUES ($1) RETURNING *', [title]);
        await broadcastMatches();
        res.status(201).json(insert.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Finish a match
app.post('/api/matches/:id/finished', async (req, res) => {
    const id = req.params.id;
    try {
        const r = await pool.query("UPDATE matches SET status='finished', ended_at=now() WHERE id=$1 RETURNING *", [id]);
        if (r.rowCount === 0) return res.status(404).json({ error: 'not found' });
        await broadcastMatches();
        res.json(r.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a match
app.delete('/api/matches/:id', async (req, res) => {
    const id = req.params.id;
    try {
        const r = await pool.query('DELETE FROM matches WHERE id=$1 RETURNING *', [id]);
        if (r.rowCount === 0) return res.status(404).json({ error: 'not found' });
        await broadcastMatches();
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- Socket.IO ---
io.on('connection', (socket) => {
    console.log('client connected', socket.id);

    // Send current matches
    broadcastMatches();

    // Send chat history
    socket.emit('chat:message-history', chatMessagesHistory);

    // Receive chat message
    socket.on('chat:message', (data) => {
        chatMessagesHistory.push(data);   // store in memory
        io.emit('chat:message', data);    // broadcast to all clients
    });

    socket.on('disconnect', () => console.log('client disconnected:', socket.id));
});

// --- Start server ---
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
