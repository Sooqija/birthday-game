const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
// Serve static frontend files from a folder named 'public'
app.use(express.static(path.join(__dirname, 'public')));

// --- GAME DATABASE (Hidden from client) ---
const gameData = [
    {
        id: 1,
        image: 'meme1.png', // Place in public/images/
        totalValue: 1000,
        hints: [
            { id: 1, cost: 100, text: "It's a classic 2012 format." },
            { id: 2, cost: 500, text: "The main character is wearing a backwards cap." },
            { id: 3, cost: 100, text: "Rhymes with 'mesh'." }
        ],
        // Normalized lower-case answers
        answers: ["scumbag steve", "steve", "classic meme"]
    },
    {
        id: 2,
        image: 'meme2.png',
        totalValue: 2000,
        hints: [
            { id: 1, cost: 200, text: "Distracted boyfriend." },
            { id: 2, cost: 400, text: "Jealousy theme." }
        ],
        answers: ["distracted boyfriend", "jealous girlfriend", "man looking back"]
    }
];

// --- API ENDPOINTS ---

// 1. Get safe level data (Hides answers, only shows image and hint structures)
app.get('/api/levels', (req, res) => {
    const safeData = gameData.map(level => ({
        id: level.id,
        image: level.image,
        totalValue: level.totalValue,
        hints: level.hints.map(h => ({ id: h.id, cost: h.cost })) // Don't send text yet
    }));
    res.json(safeData);
});

// 2. Fetch hint content securely (Deducts balance on client side dynamically)
app.post('/api/hint', (req, res) => {
    const { levelId, hintId } = req.body;
    const level = gameData.find(l => l.id === levelId);
    if (!level) return res.status(404).json({ error: "Level not found" });
    
    const hint = level.hints.find(h => h.id === hintId);
    if (!hint) return res.status(404).json({ error: "Hint not found" });

    res.json({ text: hint.text });
});

// 3. Secure Guess Verification
app.post('/api/guess', (req, res) => {
    const { levelId, guess } = req.body;
    const level = gameData.find(l => l.id === levelId);
    if (!level) return res.status(404).json({ error: "Level not found" });

    const normalizedGuess = guess.trim().toLowerCase();
    const isCorrect = level.answers.includes(normalizedGuess);

    res.json({ correct: isCorrect });
});

app.listen(PORT, () => {
    console.log(`Server running securely on http://localhost:${PORT}`);
});