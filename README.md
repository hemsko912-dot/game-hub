# 🎮 Mini Game Hub

A full-stack mini games website with **6 browser games**, **single and multiplayer modes**, and a **leaderboard**.

🔗 **Live Demo:** https://game-hub-frontend-three.vercel.app
⚙️ **Backend API:** https://game-hub-1-hx5y.onrender.com

> The backend runs on Render's free plan, so the first request may take 30-60 seconds to wake up.

## ✨ Features

- 🎯 **Guess the Number**, 🪢 **Hangman**, ✊ **Rock Paper Scissors**, 🔤 **Word Scramble**, ⭕ **Tic-Tac-Toe**, 🎲 **Truth or Dare** (coin toss decides Truth or Dare)
- Intro screen, then choose **Single Player** or **Multiplayer (2-4 players)** with player names
- 🏆 **Leaderboard** per game, saved in a database
- Truth/Dare questions served from the backend API
- Animations: screen transitions, coin flip, confetti on wins
- Responsive design for phone and desktop

## 🛠️ Tech Stack

| Part | Technology |
|------|------------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, Flask |
| Database | SQLite |
| Hosting | Vercel (frontend), Render (backend) |

## 📁 Project Structure

```
game-hub/
├── frontend/        # index.html, style.css, script.js
└── backend/         # app.py, requirements.txt
```

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/questions?type=truth\|dare` | Random Truth/Dare question |
| POST | `/api/scores` | Save a player's score |
| GET | `/api/leaderboard?game=guess` | Top 10 players for a game |

## 🚀 Run Locally

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Then open http://127.0.0.1:5000 in your browser.

## 👩‍💻 Author

**Hemalatha R** - BSc Computer Science
