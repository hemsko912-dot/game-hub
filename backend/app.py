"""Mini Game Hub - Flask backend.

Run:  python app.py   ->  open http://127.0.0.1:5000
"""
import os
import sqlite3

from flask import Flask, g, jsonify, request, send_from_directory

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(BASE_DIR, "..", "frontend")
DB_PATH = os.path.join(BASE_DIR, "gamehub.db")

# The backend also serves the files in ../frontend, so one command runs everything.
app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")

# Games that have a leaderboard
GAMES = {
    "guess": {"title": "Guess the Number", "unit": "Attempts", "lower_is_better": True},
    "hangman": {"title": "Hangman", "unit": "Points", "lower_is_better": False},
    "rps": {"title": "Rock Paper Scissors", "unit": "Wins", "lower_is_better": False},
    "scramble": {"title": "Word Scramble", "unit": "Correct", "lower_is_better": False},
}

TRUTHS = [
    "What is the most embarrassing thing that has happened to you in college?",
    "What is a silly habit you have that nobody knows about?",
    "Which Tamil movie dialogue do you say the most in daily life?",
    "What is the biggest lie you ever told your parents?",
    "Who was your first celebrity crush?",
    "What is one thing you are afraid to tell your best friend?",
    "What is the worst gift you have ever received?",
    "Which subject do you secretly dislike the most?",
    "What is your most embarrassing nickname?",
    "If you could swap lives with anyone here for a day, who would it be and why?",
    "What is the last thing you searched for on your phone?",
    "What is one goal you have never told anyone about?",
]

DARES = [
    "Sing the first two lines of your favourite song.",
    "Do 10 jumping jacks right now.",
    "Speak only in Tamil movie dialogues for the next two minutes.",
    "Do your best impression of one of your college teachers.",
    "Dance for 30 seconds without any music.",
    "Say the English alphabet backwards as fast as you can.",
    "Talk in a funny voice chosen by the group for one minute.",
    "Act like a news reader and read out today's weather forecast.",
    "Walk like a runway model across the room.",
    "Make a funny face and hold it for 15 seconds.",
    "Tell a joke. If nobody laughs, do 5 sit-ups.",
    "Draw a cat with your eyes closed and show everyone.",
]


# ---------- Database helpers ----------
def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(_exc):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    db = sqlite3.connect(DB_PATH)
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player TEXT NOT NULL,
            game TEXT NOT NULL,
            score INTEGER NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT NOT NULL CHECK (type IN ('truth', 'dare')),
            text TEXT NOT NULL UNIQUE
        );
        """
    )
    if db.execute("SELECT COUNT(*) FROM questions").fetchone()[0] == 0:
        db.executemany(
            "INSERT INTO questions (type, text) VALUES (?, ?)",
            [("truth", t) for t in TRUTHS] + [("dare", d) for d in DARES],
        )
    db.commit()
    db.close()


# ---------- Pages ----------
@app.route("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")


# Allow the frontend to be opened from another origin (Live Server, file://) during development
ALLOWED_ORIGINS = {
    "https://game-hub-frontend-three.vercel.app",
    "http://127.0.0.1:5500",
    "http://localhost:5500",
}


@app.after_request
def add_cors_headers(resp):
    if request.path.startswith("/api/"):
        origin = request.headers.get("Origin")
        if origin in ALLOWED_ORIGINS:
            resp.headers["Access-Control-Allow-Origin"] = origin
            resp.headers["Vary"] = "Origin"
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
        resp.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return resp
# ---------- Truth / Dare questions API ----------
@app.get("/api/questions")
def get_question():
    q_type = request.args.get("type", "").lower()
    if q_type not in ("truth", "dare"):
        return jsonify(error="type must be 'truth' or 'dare'"), 400
    row = get_db().execute(
        "SELECT text FROM questions WHERE type = ? ORDER BY RANDOM() LIMIT 1",
        (q_type,),
    ).fetchone()
    if row is None:
        return jsonify(error="no questions found"), 404
    return jsonify(type=q_type, text=row["text"])


@app.post("/api/questions")
def add_question():
    data = request.get_json(silent=True) or {}
    q_type = str(data.get("type", "")).lower()
    text = str(data.get("text", "")).strip()
    if q_type not in ("truth", "dare") or not 5 <= len(text) <= 200:
        return jsonify(error="type must be truth/dare and text 5-200 characters"), 400
    db = get_db()
    try:
        db.execute("INSERT INTO questions (type, text) VALUES (?, ?)", (q_type, text))
        db.commit()
    except sqlite3.IntegrityError:
        return jsonify(error="question already exists"), 409
    return jsonify(message="Question added"), 201


# ---------- Scores / leaderboard API ----------
@app.post("/api/scores")
def save_score():
    data = request.get_json(silent=True) or {}
    player = str(data.get("player", "")).strip()[:20]
    game = data.get("game")
    score = data.get("score")
    if not player:
        return jsonify(error="player name is required"), 400
    if game not in GAMES:
        return jsonify(error="unknown game"), 400
    if not isinstance(score, int) or isinstance(score, bool) or not 0 <= score <= 10000:
        return jsonify(error="score must be an integer between 0 and 10000"), 400
    db = get_db()
    db.execute(
        "INSERT INTO scores (player, game, score) VALUES (?, ?, ?)",
        (player, game, score),
    )
    db.commit()
    return jsonify(message="Score saved"), 201


@app.get("/api/leaderboard")
def leaderboard():
    game = request.args.get("game", "")
    if game not in GAMES:
        return jsonify(error="unknown game"), 400
    lower = GAMES[game]["lower_is_better"]
    best = "MIN" if lower else "MAX"  # fixed values, safe to put in SQL
    order = "ASC" if lower else "DESC"
    rows = get_db().execute(
        f"SELECT player, {best}(score) AS score FROM scores WHERE game = ? "
        f"GROUP BY player ORDER BY score {order}, player LIMIT 10",
        (game,),
    ).fetchall()
    return jsonify(
        game=game,
        title=GAMES[game]["title"],
        unit=GAMES[game]["unit"],
        leaderboard=[dict(r) for r in rows],
    )


init_db()

if __name__ == "__main__":
    app.run(debug=True)
