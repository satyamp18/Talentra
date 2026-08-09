# 🚀 TALENTRA — AI-Powered Opportunity Intelligence Platform for Students

> **Tagline:** *"Turn your potential into opportunities."*

**Author:** **Satyam Pandey**  
[![Build & Test Status](https://img.shields.io/badge/Pytest-100%25%20PASS-success?style=flat-square&logo=pytest)](https://github.com/your-org/talentra)
[![Tech Stack](https://img.shields.io/badge/Stack-FastAPI%20%7C%20React%20%7C%20XGBoost%20%7C%20Gemini-315C4A?style=flat-square)](https://github.com/your-org/talentra)
[![License](https://img.shields.io/badge/License-MIT-C9963E?style=flat-square)](LICENSE)

---

## 📌 Table of Contents
- [Author & Credits](#-author--credits)
- [Executive Summary](#-executive-summary)
- [The Problem vs The Talentra Solution](#-the-problem-vs-the-talentra-solution)
- [Key Features & Core USP](#-key-features--core-usp)
- [Supported Opportunity Verticals](#-supported-opportunity-verticals)
- [System Architecture & ML Pipeline](#-system-architecture--ml-pipeline)
- [Technology Stack](#-technology-stack)
- [Quickstart & Local Setup](#-quickstart--local-setup)
- [Docker Deployment](#-docker-deployment)
- [Testing & End-to-End Verification](#-testing--end-to-end-verification)
- [Judge Demo Walkthrough](#-judge-demo-walkthrough)
- [Future Roadmap](#-future-roadmap)

---

## 👤 Author & Credits

- **Project Lead & Developer:** **Satyam Pandey**
- **Project Name:** TALENTRA
- **Vision:** Empowering students through AI & ML Opportunity Intelligence.

---

## 💡 Executive Summary

**Talentra** is a full-stack, AI & Machine Learning powered opportunity discovery, eligibility, and personalized recommendation platform designed for college students.

Rather than acting as a static job board or aggregator, Talentra creates a **Personalized Opportunity Intelligence Layer**. It understands a student's academic background and skills, calculates strict eligibility rules, ranks opportunities using a trained XGBoost ML model, pinpoints exact skill gaps, and leverages Google Gemini AI to provide natural language match explanations.

---

## 🚨 The Problem vs The Talentra Solution

### The Problem
College students have access to thousands of hackathons, scholarships, and fellowships scattered across fragmented platforms. Students consistently miss out on high-impact opportunities because they don't know:
- **Profile Fit:** Which opportunities match their specific skillset and goals?
- **Eligibility Risks:** Are they eligible based on degree, branch, CGPA, or graduation year?
- **Hidden Skill Gaps:** What missing technology (e.g. *Docker*, *Redis*, or *PyTorch*) is holding them back?
- **Priority:** Which opportunities are worth applying to before upcoming deadlines?

### The Talentra Solution
Talentra replaces manual web searches with **personalized predictive intelligence**:
1. **Understands the Student Profile:** Academic major, CGPA, graduation year, verified skills, and learning goals.
2. **Validates Eligibility:** Automated rule engine filters out incompatible opportunities.
3. **Ranks via Machine Learning:** Hybrid content + feature vector XGBoost model outputs real match scores (`0% - 99%`).
4. **Explains Match Rationale:** Google Gemini AI articulates *"Why This Matches You"*.
5. **Surfaces Skill Gaps:** Visual comparison of matched vs. missing skills with learning advice.
6. **Learns from Interactions:** Dynamic feedback loop updates recommendation preferences in real time based on user views, saves, and applications.

---

## 🔥 Key Features & Core USP

- ⚡ **Rule-Based Eligibility Engine:** Instantly evaluates degree, branch, graduation batch, CGPA minimums, and prerequisite skills.
- 🤖 **Hybrid ML Recommendation Ranker:** Evaluates 12 numerical & semantic feature vectors (TF-IDF, Jaccard similarity, Cosine similarity, interaction weights).
- 💬 **Google Gemini AI Explanation Layer:** Generates contextual, natural language bullet points explaining match reasons and actionable skill growth plans.
- 🎯 **Skill Gap Analysis:** Displays matched vs. missing skills side-by-side with alignment percentages.
- 📊 **Real-Time Student Analytics:** Visual Recharts dashboard tracking category distribution, interaction trends, skill coverage radar, and application pipeline funnel.
- 📌 **Internal Application Tracker:** Kanban status tracker (*Saved, Applied, Under Review, Selected, Rejected, Completed*).
- 🛡️ **Admin Verification Control:** Panel for verifying new opportunities, monitoring engagement metrics, and preventing fake listings.

---

## 🎓 Supported Opportunity Verticals

Talentra focuses **exclusively** on these six high-value student growth categories:

1. 🏆 **Hackathons:** *"Build. Compete. Create."*
2. 🎓 **Scholarships:** *"Invest in your education."*
3. 💻 **Coding Contests:** *"Challenge your problem-solving."*
4. 🔬 **Research Programs:** *"Explore beyond the classroom."*
5. 🌐 **Fellowships:** *"Learn, lead, and grow."*
6. 📜 **Certifications:** *"Build verified skills."*

*(Note: Generic job and internship listings are intentionally excluded to keep the platform tailored to academic growth and competitive intelligence).*

---

## 🏗️ System Architecture & ML Pipeline

```
  Student Profile Data
         │
         ▼
  ┌─────────────────────────────────────────────────────────────────────────────────┐
  │                           AUTOMATED ELIGIBILITY ENGINE                          │
  │ Validates: Degree | Branch | Graduation Year | Min CGPA | Prerequisite Skills    │
  └────────────────────────────────────────┬────────────────────────────────────────┘
                                           │
                                           ▼
  ┌─────────────────────────────────────────────────────────────────────────────────┐
  │                         FEATURE ENGINEERING PIPELINE                            │
  │  1. skill_similarity      : Jaccard & TF-IDF match ratio                        │
  │  2. interest_similarity   : Cosine similarity of interests                      │
  │  3. education_match       : Weighted ordinal score (Degree, Grad Year, CGPA)   │
  │  4. category_preference   : Preference & interaction history weight             │
  │  5. deadline_relevance    : Exponential time decay function                     │
  │  6. semantic_similarity   : TF-IDF vector similarity of text                    │
  │  7. interaction_score     : Dynamic feedback score (VIEW, SAVE, APPLY, IGNORE)  │
  └────────────────────────────────────────┬────────────────────────────────────────┘
                                           │
                                           ▼
  ┌─────────────────────────────────────────────────────────────────────────────────┐
  │                    XGBoost / RandomForest MODEL RANKER                          │
  │          Predicts relevance probability score P(Match | Feature Vector)         │
  └────────────────────────────────────────┬────────────────────────────────────────┘
                                           │
                                           ▼
  ┌─────────────────────────────────────────────────────────────────────────────────┐
  │                         GOOGLE GEMINI AI EXPLANATION                            │
  │  Synthesizes "Why This Match?" bullet points + Personalized Skill Gap Advice   │
  └─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 💻 Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS, Lucide React, Recharts, TanStack Query |
| **Backend** | Python 3.12+, FastAPI, SQLAlchemy 2.0, Pydantic v2, JWT Authentication, Direct `bcrypt` hashing |
| **Database** | PostgreSQL 16 (production) / SQLite (zero-config local run) |
| **Machine Learning** | Scikit-learn, XGBoost, NumPy, Pandas, TF-IDF Vectorizers, Cosine Similarity |
| **Generative AI** | Google Gemini API (`gemini-1.5-flash` with deterministic template fallback) |
| **Infrastructure** | Docker, Docker Compose, Redis, Nginx |

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- Python 3.12+
- Node.js 18+ and npm

### 1. Clone & Environment Configuration
```bash
git clone https://github.com/your-org/talentra.git
cd talentra
cp .env.example .env
```

### 2. Backend Setup
```bash
# Install Python dependencies
pip install -r backend/requirements.txt
pip install email-validator

# Train ML model & Seed database with 24 verified opportunities
python ml/training/train.py
python backend/app/db/init_db.py

# Launch FastAPI Backend Server
python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000
```
- **Backend API:** `http://127.0.0.1:8000`
- **Interactive Swagger Docs:** `http://127.0.0.1:8000/docs`

### 3. Frontend Setup
```bash
# In a new terminal tab:
cd frontend
npm install
npm run dev
```
- **Frontend Application:** `http://localhost:5173`

---

## 🐳 Docker Deployment

To launch the complete production environment using Docker Compose:

```bash
docker compose up --build
```
- **Frontend App:** `http://localhost:3000`
- **Backend API:** `http://localhost:8000`

---

## 🧪 Testing & End-to-End Verification

### Backend Pytest Suite
```bash
python -m pytest backend/tests
```
*(Runs 4 automated unit tests for Auth, Eligibility Engine rules, and Skill Gap Analysis — 100% Pass Rate).*

### End-to-End API Integration Suite
```bash
python test_e2e.py
```
*(Simulates 16 steps including registration, onboarding, ML ranking, skill gaps, AI explanations, bookmarking, applications, and admin metrics).*

---

## 🏆 Judge Demo Walkthrough

1. **Landing Page:** Visit [http://localhost:5173/](http://localhost:5173/) to explore the Hero product preview card.
2. **Account Registration:** Click **Get Started** or **Register** to create a student account.
3. **Interactive Onboarding:** Complete the 5-step onboarding wizard to set your major (*B.Tech CSE*), graduation batch, skills (*Python, FastAPI, SQL*), and watch your **Profile Strength %** calculate live (**95%**).
4. **Personalized Dashboard:** View `/dashboard` to explore top opportunities ranked by XGBoost ML (*Open Source AI Hackathon 2026*).
5. **Match Card & Skill Gap:** Click any opportunity to inspect:
   - **Match Breakdown:** Skill Alignment, Interest Alignment, Eligibility.
   - **Why This Matches You:** AI natural language reasoning.
   - **Skill Gap:** Matched skills vs. recommended skills (*Docker, Redis*).
6. **Save & Apply:** Click **[Save]** or **[Apply Now]** to record application state and observe how recommendation weights update dynamically.

---

## 🔮 Future Roadmap

- 📄 **AI Resume Parser:** Automatic skill and academic criteria extraction from PDF resumes.
- 🔔 **Smart Deadline Alerts:** Telegram/WhatsApp notification triggers for closing high-match opportunities.
- 🤝 **Peer Team Matcher:** Connect students with complementary skill gaps for hackathon team formation.
- 🌐 **External API Connectors:** Automated ingestion pipelines for Unstop, Devpost, Hackerearth, and Kaggle.

---

## 📜 License & Author

**Author:** **Satyam Pandey**  
Built with ❤️ for student success. Distributed under the MIT License.
