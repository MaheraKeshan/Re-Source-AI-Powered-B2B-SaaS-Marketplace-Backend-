# ♻️ Re-Source

### AI-Powered B2B SaaS Marketplace for Industrial Symbiosis

*Turning one business's industrial by-products into another's raw materials, in Sri Lanka.*

Backend: https://github.com/MaheraKeshan/Re-Source-AI-Powered-B2B-SaaS-Marketplace-Backend-
## 📖 Overview

**Re-Source** is a cloud-based, multi-tenant Software-as-a-Service (SaaS) marketplace that facilitates **industrial symbiosis** in Sri Lanka, a model where the waste stream of one organization becomes the input of another.

Today, there is no centralized or intelligent digital system in Sri Lanka that lets businesses efficiently discover, trade, and negotiate industrial by-product exchanges. Reusable materials get discarded simply because producers and potential consumers can't find each other. Re-Source closes that gap by combining:

- 🛒 **A B2B marketplace** for listing, browsing, ordering, and tracking industrial by-products
- 🧠 **AI-powered semantic matchmaking** that goes beyond keyword search
- 💬 **Real-time negotiation** between buyers and producers
- 🌍 **Sustainability analytics** tracking CO₂ saved and waste reused

> **Status:** Functional prototype, validated through structured unit, integration, system, performance, and compatibility testing.
> **Timeline:** November 2025 – April 2026 · **Type:** Individual software engineering project (full-stack)

---

## ✨ Key Features

### 🧠 AI-Powered Semantic Matchmaking
Listing text is converted into **vector embeddings** and compared by semantic similarity, so material requests match relevant listings even without exact keyword overlap. A **fallback behavior** handles cases where no strong semantic match exists.

### 🤖 AI Chatbot Assistant
An integrated chatbot guides users through the platform. The frontend sends filtered conversation history to a backend chatbot endpoint and renders responses directly in the Re-Source interface.

### 💬 Real-Time B2B Negotiation
Socket.io provides **room-based private communication**: load message history, join rooms, send and receive messages instantly, with no page refresh. Messages are persisted and remain visible after reload.

### 🏢 Multi-Tenancy & Governance
Multiple organizations share one platform with organization-aware access boundaries. A **Tenant Verification** module lets administrators vet organizations before any trading activity.

### 📊 Sustainability Analytics
Dashboards surface environmental impact metrics (**CO₂ reduction** and **waste diversion**) alongside marketplace KPIs, so resource exchange can be viewed next to its environmental contribution.

### 🔐 Security & Access Control
- JWT-based stateless authentication
- Role-aware authorization (Customer / Producer / Administrator)
- bcrypt password hashing
- Administrator approval workflows
- CORS restrictions for authorized frontend access
- Google login, password reset, and OTP workflows

---

## 👥 User Roles

| Role | Capabilities |
|---|---|
| **Customer** | Browse and search materials, AI semantic search, view product details, manage cart, place and track orders, chat with producers, use the AI assistant |
| **Producer** | Create, update, and manage listings and media, review customer interactions, negotiate in real time |
| **Administrator** | Approve users and tenants, manage products, orders, and reviews, view analytics, KPIs, and sustainability metrics |

---

## 🏗️ System Architecture

Re-Source follows a **multi-tenant 3-tier architecture** that separates presentation, application logic, and data/external services. The backend acts as the central orchestration layer between the frontend, database, media storage, AI services, and the real-time layer.

```mermaid
flowchart TB
    subgraph T1["Tier 1 · Presentation (Vercel)"]
        B[User Web Browser] --> R[React.js SPA]
    end

    subgraph T2["Tier 2 · Application (Render)"]
        E[Express.js REST API]
        S[Socket.io Real-Time Server]
        A[Auth Controller · JWT]
        L[AI Logic · LangChain]
    end

    subgraph T3["Tier 3 · Data & External Services"]
        M[(MongoDB<br/>Users, Tenants, Listings)]
        SB[(Supabase<br/>Media Storage)]
        AI[OpenAI / Hugging Face<br/>Vector Embeddings]
    end

    R -- HTTPS REST --> E
    R -- WebSocket --> S
    R -. Load images directly .-> SB
    E --> A
    E --> L
    E -- Read/Write JSON --> M
    E -- Image URLs --> SB
    L -- Generate vectors --> AI
```

**Design highlights**

- Stateless backend pattern with REST for standard requests and WebSockets for real-time interactions
- MVC-style separation in the backend: routes, controllers, models, services, and utilities
- Application, storage, and AI responsibilities are separated in the cloud architecture

---

## 🧰 Tech Stack

| Area | Technologies |
|---|---|
| **Frontend** | React.js, Vite, React Router, Tailwind CSS, Framer Motion, Axios, Three.js |
| **Backend** | Node.js, Express.js, Mongoose |
| **Database** | MongoDB / MongoDB Atlas |
| **AI / ML** | LangChain, Hugging Face Inference APIs, OpenAI APIs |
| **Real-time** | Socket.io / WebSockets |
| **Security** | JWT, bcrypt, role-based authorization, Google OAuth |
| **Storage** | Supabase |
| **Testing & Tools** | Jest, React Testing Library, Postman, Chrome DevTools |
| **Hosting** | Vercel (frontend), Render (backend) |

---

## 🚀 Getting Started

> ⚠️ The commands, folder names, and environment variable names below are **placeholders**. Adjust them to match your repository's actual structure.

### Prerequisites

- Node.js (LTS) and npm
- A MongoDB instance (local or MongoDB Atlas)
- A Supabase project (for media storage)
- API keys for OpenAI and/or Hugging Face
- Google OAuth credentials (for Google login)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/re-source.git
cd re-source

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

### Environment variables

Create a `.env` file in the backend directory (names are illustrative):

```env
PORT=5000
MONGODB_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
OPENAI_API_KEY=<your-openai-key>
HUGGINGFACE_API_KEY=<your-huggingface-key>
SUPABASE_URL=<your-supabase-url>
SUPABASE_KEY=<your-supabase-key>
GOOGLE_CLIENT_ID=<your-google-client-id>
CLIENT_URL=http://localhost:5173
```

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

### Run locally

```bash
# Backend
cd backend
npm run dev

# Frontend (in a second terminal)
cd frontend
npm run dev
```

### Seed demo data

The AI matchmaking needs existing listings to produce meaningful matches. The project includes a data-seeding script that generates synthetic listings for evaluation. Run it after your database is connected (script name and path depend on your repo).

---

## 🧪 Testing & Verification

The project was verified at three levels: **unit**, **integration**, and **system (black-box)** testing.

| Metric | Result |
|---|---|
| Functional test cases | 30 documented (TC-01 to TC-30) |
| Performance test cases | 5 documented |
| Testing levels | Unit, integration, system / black-box |
| Exit status | No critical unresolved issues in validated core flows |

**Coverage areas**

- **Authentication:** registration, login, Google login, password reset, OTP
- **Marketplace:** product creation, listing, search, detail retrieval, producer management
- **AI:** semantic matchmaking, low-match fallback, chatbot responses
- **Transactions:** cart, checkout, payment states, order creation, tracking, history
- **Communication:** private rooms, real-time delivery, notifications
- **Administration:** user approval, product/order/review management, KPI analytics

Tools used: Jest, React Testing Library, Postman (API behavior), and Chrome DevTools (frontend and Socket.io inspection).

---

## 🛠️ Engineering Challenges & Solutions

| Challenge | Response |
|---|---|
| **AI cold start:** matchmaking needs existing listings to show meaningful matches | Added a data-seeding script that creates synthetic test data for evaluation |
| **AI API latency:** OpenAI calls could take 1–3 seconds | Decoupled AI processing from the main request loop into asynchronous background tasks |
| **Mobile access:** user feedback showed target users often browse on mobile | Pivoted to a responsive, mobile-first frontend |
| **Trust barrier:** businesses need confidence in counterparties | Built a Tenant Verification module so admins can verify organizations before trading |

---

## 🗓️ Development Timeline

The project followed an **Agile** methodology with iterative delivery. Sprints progressed from authentication and tenant management, to core marketplace CRUD, then AI and real-time communication.

| Period | Phase |
|---|---|
| Nov – Dec 2025 | Requirement analysis & literature review |
| Dec 2025 – Jan 2026 | System design & architecture planning |
| Jan – Feb 2026 | Core MERN development and authentication |
| Feb – Mar 2026 | AI module development |
| Mar 2026 | Real-time communication integration |
| Mar – Apr 2026 | Testing, evaluation & optimization |
| Apr 2026 | Final report and presentation |

Requirements were gathered through surveys and stakeholder engagement with manufacturing entities in Sri Lanka.

---

## 🎯 Skills Demonstrated

- Full-stack web application architecture and implementation
- REST API and database-driven application development
- AI service integration and semantic search (vector embeddings)
- Real-time WebSocket communication
- Authentication, authorization, tenant verification, and security controls
- Responsive UI development with Three.js presentation-layer enhancements
- Testing strategy, defect handling, performance observation, and iterative refinement
- Requirements analysis and stakeholder-informed feature design

---

## 🔭 Project Scope

Re-Source is a **functional prototype** built as an academic software engineering project. It demonstrates the full workflow: marketplace operations, AI matchmaking, chatbot assistance, real-time chat, order processing, role management, reviews, notifications, analytics, and sustainability reporting within a single SaaS architecture. It is not presented as a production-hardened platform.

---

## 👤 Author

**Mahera Keshan**
Software Engineering Project · November 2025 – April 2026


---

## 📄 License

Add your preferred license here (e.g., MIT) and include a `LICENSE` file in the repository.
