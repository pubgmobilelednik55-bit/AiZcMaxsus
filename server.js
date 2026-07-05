const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Sizning API kalitingiz
const GEMINI_API_KEY = "AQ.Ab8RN6L9g2fAv-RvmYYBVeclyd70ikHcWF6i5rGHWuF-E90jCA";

// 2026-yilning eng so'nggi va tezkor Gemini 3.1 Flash Lite endpointi
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${GEMINI_API_KEY}`;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/api/chat', async (req, res) => {
    try {
        const { message, history } = req.body;

        // Gemini API 3.x versiyalari uchun to'g'ri kontent tuzilishi
        let contents = [];
        
        if (history && history.length > 0) {
            contents = history.map(msg => ({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: msg.text }]
            }));
        }
        
        contents.push({
            role: 'user',
            parts: [{ text: message }]
        });

        const response = await fetch(GEMINI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ contents: contents })
        });

        const data = await response.json();
        
        // API javobini aniq tekshirish
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {
            const reply = data.candidates[0].content.parts[0].text;
            res.json({ reply });
        } else {
            console.error("API Xatoligi tafsiloti:", JSON.stringify(data));
            res.status(500).json({ error: "Model javob bera olmadi." });
        }
    } catch (error) {
        console.error("Backend tizimida xatolik:", error);
        res.status(500).json({ error: "Server ichki xatoligi yuz berdi." });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gemini Elite 3.1 Flash ${PORT}-portda ishlamoqda.`);
});
