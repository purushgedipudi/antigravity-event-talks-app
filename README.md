# BigQuery Release Notes Hub & Tweet Composer

A premium, modern dashboard web application built with **Python Flask** (backend) and **vanilla HTML5, JavaScript, and CSS3** (frontend) that fetches Google Cloud's BigQuery RSS release notes feed, parses individual updates, and enables tweet composition through X (Twitter) Web Intents.

## 🚀 Features

* **Granular Feed Parsing**: Extracts updates dynamically (Features, Announcements, Deprecated, Resolved) by parsing the feed's HTML content structure.
* **Smart Caching**: Local caching of parsed notes with a 10-minute expiry to keep load times instantaneous and prevent feed rate limits.
* **Simulated Tweet Composer**: Compose messages with preset style templates (Standard, Tech, Bullets, Minimal).
* **Live Tweet Preview**: Simulates a live desktop Twitter/X post wrapper as you type.
* **Dynamic Character Count**: Visual progress ring updates text limits according to X link shortening constraints (links are counted as 23 characters).
* **Glassmorphic Design**: Clean dashboard layout with radial gradient glow-effects, custom Outfit/Inter typography, and subtle micro-animations.

## ⚙️ Running Locally

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/purushgedipudi/antigravity-event-talks-app.git
   cd antigravity-event-talks-app
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Start the Flask Application**:
   ```bash
   python app.py
   ```

4. **Navigate in Browser**:
   Open [http://127.0.0.1:5000](http://127.0.0.1:5000)

## 📁 File Structure

* `app.py` - Flask web server and feed parser logic.
* `requirements.txt` - Python requirements.
* `templates/index.html` - Dashboard HTML layout structure.
* `static/style.css` - UI layout styling.
* `static/main.js` - Dynamic JS logic (Twitter length counter, search, template chips).
* `.gitignore` - Standard Python and IDE ignores.
