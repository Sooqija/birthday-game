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
        id: 0,
        image: 'd170e5e7-0767-424c-a291-51442dc17742.png', // Place in public/images/
        cost: 1500,
        guesses: [
            {   
                id: 1,
                cost: 200,
                answer: "ментор сани",
                hint: {
                   enabled: true,
                   cost: 100,
                   text: "чей ментор?",
                }
            },
            {   
                id: 2,
                cost: 100,
                answer: "cs 2"
            },
            {   
                id: 3,
                cost: 500,
                answer: "sydney sweeney",
                hint: {
                    enabled: true,
                    cost: 200,
                    text: "Актриса из Эйфории: Sydney ...",
                }
            },
            {   
                id: 4,
                cost: 200,
                answer: "индустрия"
            },
            {   
                id: 5,
                cost: 100,
                answer: "haval"
            },
            {   
                id: 6,
                cost: 400,
                answer: "кресло сани"
            },
        ],
    },
    {
        id: 1,
        image: 'd17f4081-6a93-47ff-99b2-67efa358659b.png',
        cost: 2000,
        guesses: [
            {   
                id: 1,
                cost: 200,
                answer: "ментор сани",
                hint: {
                   enabled: true,
                   cost: 100,
                   text: "чей ментор?",
                }
            },
            {   
                id: 2,
                cost: 100,
                answer: "cs 2"
            },
            {   
                id: 3,
                cost: 500,
                answer: "Sydney Sweeney",
                hint: {
                    enabled: true,
                    cost: 200,
                    text: "Актриса из Эйфории: Sydney ...",
                }
            },
            {   
                id: 4,
                cost: 200,
                answer: "индустрия"
            },
            {   
                id: 5,
                cost: 100,
                answer: "haval"
            },
            {   
                id: 6,
                cost: 400,
                answer: "кресло сани"
            },
        ],
    },
];

// --- API ENDPOINTS ---

// 1. Get safe level data (Hides answers, only shows image and hint structures)
app.get('/api/levels', (req, res) => {
    const levelData = gameData.map(level => ({
        id: level.id,
        image: level.image,
        cost: level.cost,
        hints: level.guesses
            .filter(guess => guess.hint)
            .map(guess => ({
            id: guess.id,
            enabled: guess.hint.enabled,
            cost: guess.hint.cost
        }))
    }));
    res.json(levelData);
});

// 2. Fetch hint content securely (Deducts balance on client side dynamically)
app.post('/api/hint', (req, res) => {
    const { levelId, guessId } = req.body;
    const level = gameData.find(l => l.id === levelId);
    if (!level) return res.status(404).json({ error: "Level not found" });
    
    const targetGuess = level.guesses.find(g => g.id === guessId);
    if (!targetGuess || !targetGuess.hint)
        return res.status(404).json({ error: "Hint not found" });

    res.json({ text: targetGuess.hint.text });
});

// 3. Secure Guess Verification
app.post('/api/guess', (req, res) => {
    const { levelId, guess } = req.body;
    const level = gameData.find(l => l.id === levelId);
    if (!level) return res.status(404).json({ error: "Level not found" });

    const normalizedGuess = guess.trim().toLowerCase();
    const matchedGuess = level.guesses.find(g => g.answer === normalizedGuess);

    if (matchedGuess) {
        res.json({
            guessId: matchedGuess.id,
            correct: true,
            cost: matchedGuess.cost
        })
    } else {
        res.json({
            guessId: -1,
            correct: false,
            cost: 0
        })
    }
});

app.listen(PORT, () => {
    console.log(`Server running securely on http://localhost:${PORT}`);
});