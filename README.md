# NOVA — Smart General Knowledge Chatbot

A production-ready AI chatbot powered by Claude (Anthropic), built with Next.js 14.  
Ask anything across science, history, math, culture, technology, and more.

## ✨ Features

- 🧠 **Multi-turn memory** — remembers the full conversation context
- 🎯 **Structured responses** — category, confidence score, fun facts, follow-up questions
- 🔒 **Secure API** — your Anthropic key stays server-side, never exposed to the browser
- 🛡️ **Guardrails** — politely refuses off-topic or harmful requests
- 💅 **Beautiful UI** — dark theme with smooth animations

---

## 🚀 Deploy to Vercel (5 minutes)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nova-chatbot.git
git push -u origin main
```

### Step 2 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Import your GitHub repo
4. In **Environment Variables**, add:
   ```
   ANTHROPIC_API_KEY = sk-ant-...your-key-here...
   ```
5. Click **Deploy** — done! 🎉

You'll get a shareable URL like `https://nova-chatbot.vercel.app`

---

## 💻 Run Locally

### Prerequisites
- Node.js 18+
- An Anthropic API key → [console.anthropic.com](https://console.anthropic.com)

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Create your env file
cp .env.example .env.local

# 3. Add your API key to .env.local
#    Open the file and replace: your_api_key_here
#    with your real key from console.anthropic.com

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — your chatbot is running!

---

## 📁 Project Structure

```
nova-chatbot/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.js      ← 🔒 Secure backend (API key lives here)
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── components/
│   └── ChatBot.js            ← 🎨 Full UI component
├── .env.example              ← Copy to .env.local
├── .env.local                ← ⚠️ Never commit this!
├── .gitignore
├── next.config.mjs
├── package.json
└── README.md
```

---

## 🧠 AI Skills Demonstrated

| Concept | Where |
|---|---|
| System prompt with persona | `app/api/chat/route.js` → `SYSTEM_PROMPT` |
| Structured JSON output | `SYSTEM_PROMPT` response format section |
| Multi-turn conversation memory | `history` state in `ChatBot.js` |
| Guardrails | `SYSTEM_PROMPT` guardrails section |
| Confidence scoring | Parsed from Claude's JSON response |
| Follow-up generation | `follow_ups` field in response |
| Secure API key handling | Server-only `route.js`, never in client |

---

## 🔧 Customization

### Change the chatbot's domain
Edit `SYSTEM_PROMPT` in `app/api/chat/route.js`:
- Change "General Knowledge" to "Customer Support", "HR Assistant", etc.
- Update `YOUR CAPABILITIES` to match your domain
- Adjust guardrails as needed

### Add more features
- **Streaming responses** — use `anthropic.messages.stream()`
- **Persistent history** — store `history` in a database (e.g. Supabase)
- **Authentication** — add NextAuth.js for user accounts
- **Rate limiting** — add middleware to protect your API route

---

## ⚠️ Security Notes

- **Never** commit `.env.local` — it's in `.gitignore`
- **Never** put your API key in client-side code
- For high-traffic apps, add rate limiting to `/api/chat/route.js`
- Set spending limits on your Anthropic account dashboard

---

Built with ❤️ using [Next.js](https://nextjs.org) + [Claude API](https://anthropic.com)
