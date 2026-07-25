# AI Kids Studio 🚀🎨

**AI Kids Studio** is a full-stack AI-powered video generator, story script studio, and YouTube Shorts automation platform tailored specifically for kids' content creators, animators, parents, and storytellers.

---

## 🌟 Features

- **AI Story Generator**: Generate engaging multi-scene kids' stories with custom character design, length (8 or 10 scenes), and art styles (3D Pixar, 2D Anime, Watercolor, Claymation, Disney Magical, Storybook).
- **AI Trend Radar**: Real-time YouTube Shorts trend finder with viral scoring, search volume, target age groups, best upload times, hooks, and thumbnail prompts across 8 countries.
- **YouTube Studio & Scheduler**: Export video metadata, hashtags, SEO tags, thumbnail prompts, and scheduled posts directly to Google Drive or YouTube Data API.
- **Content Calendar**: Interactive drag-and-drop posting schedule to plan and organize YouTube Shorts releases.
- **API Settings & Security**: Encrypted client-side storage for Google Gemini API Keys, Firebase credentials, and YouTube OAuth credentials.
- **Export Formats**: PDF storybooks, DOCX production scripts, JSON metadata, and CSV scheduling files.
- **Multi-language Support**: Full Arabic and English bilingual interface with right-to-left (RTL) support.

---

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion (Framer Motion)
- **Backend**: Node.js, Express, ESBuild, TSX
- **AI Engine**: `@google/genai` (Google Gemini 1.5 Pro)
- **Build Tool**: Vite 6
- **Storage & Persist**: LocalStorage with Firestore / Firebase integration support

---

## 🚀 Quick Start & Local Setup

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Installation

1. **Clone or Extract Repository**:
   ```bash
   git clone <repository-url>
   cd ai-kids-studio
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the project root:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3000
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

5. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

---

## 📁 Project Structure

```
├── src/
│   ├── components/
│   │   ├── Header.tsx            # Global navigation header
│   │   ├── TopicForm.tsx         # Story generation prompt input
│   │   ├── SceneCard.tsx         # Scene timeline & audio player
│   │   ├── AITrendsPage.tsx      # YouTube Shorts viral trend finder
│   │   ├── YouTubeStudio.tsx     # YouTube metadata & publishing studio
│   │   ├── ContentCalendar.tsx   # Interactive post scheduler
│   │   ├── SettingsPage.tsx      # API Keys & credential manager
│   │   ├── ProjectsPage.tsx      # Saved story projects
│   │   └── ...
│   ├── App.tsx                   # Main layout & state router
│   ├── types.ts                  # Shared TypeScript interfaces
│   └── index.css                 # Global Tailwind styles
├── server.ts                     # Express server + Vite middleware
├── package.json                  # Dependencies & npm scripts
├── vite.config.ts                # Vite configuration
└── README.md                     # Documentation
```

---

## 🔒 API Keys & Credentials Setup

You can set up your API keys directly inside the application's **API Settings** page (`/settings`):
- **Gemini API Key**: Obtain for free at [Google AI Studio](https://aistudio.google.com/app/apikey).
- **Firebase Config**: Obtain from your [Firebase Console](https://console.firebase.google.com/).
- **YouTube OAuth**: Obtain from [Google Cloud Console](https://console.cloud.google.com/).

---

## 📄 License

MIT License. Built for creators and developers.
