# LocalRankPro — GBP Auditor

AI-powered Google Business Profile audit tool. Scores a business profile across 6 categories and generates prioritized recommendations — based only on data you enter, never hallucinated.

---

## Deploy to Vercel

### 1. Unzip and open Terminal
Navigate to this folder in Command Prompt:
```
cd Desktop\localrankpro-auditor
```

### 2. Install dependencies
```
npm install
```

### 3. Test locally (optional)
```
npm run dev
```
Open http://localhost:5173

### 4. Push to GitHub
Create a new repo on github.com called `localrankpro-auditor`, then:
```
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/Rovick7/localrankpro-auditor.git
git push -u origin main
```

### 5. Deploy on Vercel
- Go to vercel.com
- Add New Project → select localrankpro-auditor
- Click Deploy

### 6. Add API Key
In Vercel → Settings → Environment Variables:
- Name: ANTHROPIC_API_KEY
- Value: your key from console.anthropic.com
- Save → Redeploy

---

## What's Fixed vs Base44 Version
- AI no longer searches the internet and invents data
- Star rating and review count come directly from what you enter
- All scores are based strictly on provided information
- No more hallucinated ratings or fake reviews
