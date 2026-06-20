# ☁️ BigQuery Release Notes Hub & Tweet Composer

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue?logo=python&logoColor=white)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-3.0%2B-lightgrey?logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![VanillaJS](https://img.shields.io/badge/Vanilla-JS-yellow?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

A gorgeous, responsive developer dashboard built with a **Python Flask** backend and a **vanilla HTML5, JavaScript, and CSS3** frontend. The application aggregates, processes, and displays Google Cloud BigQuery release notes, enabling developers to select specific updates, automatically format them using styling templates, and share them directly on X (Twitter).

---

## ✨ Features

- ⚙️ **Smart Feed Decomposition**: Dynamically parses the Atom RSS feed and splits entries by `<h3>` tags to extract individual updates (e.g., Features, Announcements, Resolved, Deprecated) rather than displaying wall-of-text daily logs.
- ⚡ **Performance Caching**: Employs an in-memory caching engine with a **10-minute TTL** (time-to-live) and automatic stale-cache fallbacks to guarantee instant load times and prevent API rate-limiting.
- 🐦 **Interactive X Composer**: Slide-out drafting panel populated with custom styling presets (Standard, Excited Tech, Key Bullets, Minimal).
- 📏 **Link-Aware Character Counter**: Matches X (Twitter)'s shortened link parser (which counts all URLs as exactly 23 characters) to calculate real remaining character limits.
- 🎨 **Aesthetic Dark Theme**: Premium UI styled with Outfit & Inter typography, frosted glass effects (backdrop-filters), radial glow elements, and micro-interactions.
- 📱 **Responsive Grid**: Fluid layout transitioning from a three-column dashboard on desktop to collapsible sidebar navigation drawers on mobile.

---

## 🛠️ Architecture

```mermaid
graph TD
    A[Google Cloud Feed XML] -->|Parsed by ElementTree| B[Flask Server: app.py]
    B -->|Isolates h3 Updates via BeautifulSoup| C[JSON API: /api/releases]
    C -->|Fetch API| D[JS Engine: main.js]
    D -->|Builds DOM Nodes| E[UI Dashboard: index.html]
    E -->|Selects Update Card| F[Simulated Tweet Composer]
    F -->|Opens intent link| G[X / Twitter Intent Interface]
```

---

## 📁 Repository Structure

- [app.py](file:///C:/projects/agy-cli-projects/bq-releases-notes/app.py) - Flask web server, Atom parser engine, and in-memory cache definitions.
- [requirements.txt](file:///C:/projects/agy-cli-projects/bq-releases-notes/requirements.txt) - Python package dependencies.
- [templates/index.html](file:///C:/projects/agy-cli-projects/bq-releases-notes/templates/index.html) - Structural semantic layouts and SVG assets.
- [static/style.css](file:///C:/projects/agy-cli-projects/bq-releases-notes/static/style.css) - CSS custom properties, grid layouts, badge templates, and animations.
- [static/main.js](file:///C:/projects/agy-cli-projects/bq-releases-notes/static/main.js) - Clientside state tracking, search/filters, SVG progress loaders, and Tweet compiler helpers.
- [.gitignore](file:///C:/projects/agy-cli-projects/bq-releases-notes/.gitignore) - Standard Python, IDE, and temporary systems exclusion lists.

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10 or higher
- Git

### Installation & Launch

1. **Clone the repository**:
   ```bash
   git clone https://github.com/purushgedipudi/antigravity-event-talks-app.git
   cd antigravity-event-talks-app
   ```

2. **Install requirements**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Start the Flask server**:
   ```bash
   python app.py
   ```

4. **Open in browser**:
   Navigate to [http://127.0.0.1:5000](http://127.0.0.1:5000).

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
