# Hema's Mini Game Hub (Frontend + Flask Backend)

## Folder structure
```
game-hub/
├── frontend/             # What the user sees (HTML, CSS, JS)
│   ├── index.html
│   ├── style.css
│   └── script.js         # 6 games + API calls
└── backend/              # Server (Flask + SQLite)
    ├── app.py
    └── requirements.txt
```

## Run
```
cd backend
pip install -r requirements.txt
python app.py
```
Open http://127.0.0.1:5000. The backend serves the `frontend` folder too, and creates `gamehub.db` automatically.

Optional: open `frontend/index.html` separately (VS Code Live Server or double-click). It will still call the backend at http://127.0.0.1:5000, so keep `python app.py` running.

## API
| Method | URL | Purpose |
|--------|-----|---------|
| GET  | `/api/questions?type=truth\|dare` | Random Truth/Dare question |
| POST | `/api/questions` `{type, text}` | Add your own question |
| POST | `/api/scores` `{player, game, score}` | Save a score |
| GET  | `/api/leaderboard?game=guess\|hangman\|rps\|scramble` | Top 10 players |

## Scoring
- Guess the Number: attempts (fewer is better), saved automatically on win
- Hangman: 10 + 2 x lives left, saved automatically on win
- Rock Paper Scissors / Word Scramble: tap "Save Score" button (wins / correct answers)

## Add a new game
1. Add a menu button and a screen `div` in `frontend/index.html`
2. Add its logic in `frontend/script.js` and hook it in the menu navigation
3. For a leaderboard, add the game in `GAMES` in `backend/app.py` and an option in the leaderboard dropdown
