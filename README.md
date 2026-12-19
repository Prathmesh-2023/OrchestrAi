<div align="center">

<br />

<p>
  <img src="https://img.shields.io/badge/React_19-0A0A12?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Node.js-0A0A12?style=flat-square&logo=nodedotjs&logoColor=5FA04E" alt="Node.js" />
  <img src="https://img.shields.io/badge/LangGraph-0A0A12?style=flat-square&logo=langchain&logoColor=1C9C8C" alt="LangGraph" />
  <img src="https://img.shields.io/badge/MongoDB-0A0A12?style=flat-square&logo=mongodb&logoColor=47A248" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Redis-0A0A12?style=flat-square&logo=redis&logoColor=FF4438" alt="Redis" />
  <img src="https://img.shields.io/badge/AWS-0A0A12?style=flat-square&logo=amazonwebservices&logoColor=FF9900" alt="AWS" />
</p>

<p>
  <a href="#-agents">Agents</a> &nbsp;·&nbsp;
  <a href="#-architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#-quick-start">Quick start</a> &nbsp;·&nbsp;
  <a href="#-api">API</a> &nbsp;·&nbsp;
  <a href="#-deployment">Deployment</a>
</p>

</div>

<br />

## ✦ Overview

**OrchestrAI** is a full-stack AI workspace where one chat interface fronts a team of specialized agents. A LangGraph router reads each request and hands it to the right agent. It can chat, search the web, write code, read PDFs, build slide decks, and generate images, all behind a session-aware gateway with built-in credits and billing.

<table>
  <tr>
    <td width="33%" valign="top">
      <h4>🧠 Intelligent routing</h4>
      LangGraph picks the right agent automatically, or you choose one explicitly.
    </td>
    <td width="33%" valign="top">
      <h4>🧱 Microservices</h4>
      Gateway, auth, chat, agent and billing run as independent, containerized services.
    </td>
    <td width="33%" valign="top">
      <h4>☁️ Ship-ready</h4>
      Change-aware CI/CD to Amazon ECR, ECS, S3 and CloudFront.
    </td>
  </tr>
</table>

<br />

## ✦ Agents

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>💬 Chat</h3>
      Context-aware conversation with history loaded from Redis and MongoDB.
      <br /><sub><b>1 credit</b> · 20 req/min</sub>
    </td>
    <td width="33%" valign="top">
      <h3>🔎 Search</h3>
      Live web research with Tavily results and images woven into the answer.
      <br /><sub><b>5 credits</b> · 5 req/min</sub>
    </td>
    <td width="33%" valign="top">
      <h3>🧩 Coding</h3>
      Generates complete project files and returns them as UI artifacts.
      <br /><sub><b>10 credits</b> · 5 req/min</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <h3>📄 PDF</h3>
      Generate PDFs, ask questions about uploads with Weaviate retrieval, or analyze images.
      <br /><sub><b>10 credits</b> · 5 req/min</sub>
    </td>
    <td width="33%" valign="top">
      <h3>📊 Slides</h3>
      Builds a six-slide PowerPoint and returns a time-limited S3 download link.
      <br /><sub><b>10 credits</b> · 5 req/min</sub>
    </td>
    <td width="33%" valign="top">
      <h3>🎨 Image</h3>
      Enhances your prompt, renders with FLUX.1-schnell on Cloudflare, stores it in S3.
      <br /><sub><b>10 credits</b> · 5 req/min</sub>
    </td>
  </tr>
</table>

> Uploaded PDFs route to `pdfRag` and uploaded images to `imageAnalyzer`. Text routing recognizes `chat`, `search`, `coding`, `pdf`, `ppt` and `image`. Rate limits are enforced per user in Redis.

<br />

## ✦ Architecture

<div align="center">
  <img src="assets/architecture.svg" alt="OrchestrAI architecture diagram" width="100%" />
</div>

<br />

The gateway proxies auth without protection. Chat, agent and billing routes require a `session` cookie that resolves in Redis, and receive the authenticated user in the internal `x-user-id` header.

<details>
<summary><b>Follow a request end to end</b></summary>

<br />

```mermaid
sequenceDiagram
  autonumber
  actor U as You
  participant G as Gateway
  participant A as Agent service
  participant L as LangGraph
  participant T as Models & tools
  participant C as Chat / Auth

  U->>G: Prompt + session cookie
  G->>G: Resolve session in Redis
  G->>A: Forward with x-user-id
  A->>A: Check rate limit
  A->>L: Route to an agent
  L->>T: Search, generate, retrieve
  T-->>L: Results
  L-->>A: Final output
  A->>C: Persist messages, deduct credits
  A-->>U: Response and artifacts
```

</details>

<details>
<summary><b>Services at a glance</b></summary>

<br />

| Service   | Port | Responsibility                                                                     |
| --------- | ---: | ---------------------------------------------------------------------------------- |
| `gateway` | 8000 | CORS, session protection, `/api` routing, `x-user-id` propagation                  |
| `auth`    | 8001 | Firebase token verification, users, Redis sessions, plans, atomic credit deduction |
| `chat`    | 8002 | Conversations and messages                                                         |
| `agent`   | 8003 | LangGraph router, specialized agents, uploads, S3 and vectors                      |
| `billing` | 8004 | Razorpay orders, signature verification, payment records                           |
| `redis`   | 6379 | Sessions, memory and rate-limit keys (Docker Compose)                              |

</details>

<details>
<summary><b>Tech stack</b></summary>

<br />

| Area            | Technologies                                                                              |
| --------------- | ----------------------------------------------------------------------------------------- |
| Client          | React 19, Vite, Tailwind CSS, Redux Toolkit, Axios, Motion, Monaco Editor, React Markdown |
| Services        | Node.js, Express 5, `express-http-proxy`, CORS, cookie-parser, Morgan                     |
| Identity        | Firebase client SDK, Firebase Admin token verification, HTTP-only session cookie          |
| Data            | MongoDB with Mongoose, Redis with ioredis                                                 |
| Agents          | LangGraph, LangChain, Groq, OpenRouter, Google Generative AI                              |
| AI integrations | Tavily, Weaviate Cloud, Cloudflare Workers AI (`flux-1-schnell`)                          |
| Files           | Multer, PDFKit, PptxGenJS, Amazon S3 presigned downloads                                  |
| Payments        | Razorpay                                                                                  |
| Delivery        | Docker, GitHub Actions, Amazon ECR, ECS, S3, CloudFront                                   |

</details>

<details>
<summary><b>Repository layout</b></summary>

<br />

```text
.
├── .github/workflows/deploy.yml     # Change-aware AWS deployment
├── backend/
│   ├── docker-compose.yml           # Local Redis
│   ├── gateway/                     # Express gateway and proxy middleware
│   ├── shared/redis/                # Shared Redis client
│   └── services/
│       ├── auth/                    # Firebase, users, sessions, credits
│       ├── chat/                    # Conversations and messages
│       ├── agent/                   # LangGraph, agents, uploads, S3, vectors
│       └── billing/                 # Razorpay orders and verification
└── frontend/
    ├── src/                         # React UI, Redux, components
    ├── utils/                       # Axios and Firebase configuration
    └── public/                      # Static assets
```

</details>

<br />

## ✦ Quick start

**Prerequisites:** a current Node.js LTS, Docker with Compose, a MongoDB connection URI, and credentials for the integrations you want to use (Firebase, Groq, Gemini, OpenRouter, Tavily, Weaviate, AWS S3, Cloudflare Workers AI, Razorpay).

**1. Install dependencies**

```bash
cd backend && npm install
npm --prefix gateway install
npm --prefix services/auth install
npm --prefix services/chat install
npm --prefix services/agent install
npm --prefix services/billing install

cd ../frontend && npm install
```

**2. Configure environment**

Create a `.env` in the frontend and in each service directory. These files are git-ignored, so never commit real credentials.

<details>
<summary><b>Frontend</b> · <code>frontend/.env</code></summary>

```dotenv
VITE_SERVER_URL=http://localhost:8000
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

</details>

<details>
<summary><b>Gateway</b> · <code>backend/gateway/.env</code></summary>

```dotenv
PORT=8000
FRONTEND_URI=http://localhost:5173
AUTH_SERVICE=http://localhost:8001
CHAT_SERVICE=http://localhost:8002
AGENT_SERVICE=http://localhost:8003
BILLING_SERVICE=http://localhost:8004
REDIS_URL=redis://localhost:6379
```

</details>

<details>
<summary><b>Auth</b> · <code>backend/services/auth/.env</code></summary>

```dotenv
PORT=8001
MONGODB_URI=mongodb+srv://username:password@cluster.example.mongodb.net/orchestrai
REDIS_URL=redis://localhost:6379
```

The service imports `serviceAccountKey.json` for Firebase Admin. Provide a valid service-account file locally and keep it out of source control.

</details>

<details>
<summary><b>Chat</b> · <code>backend/services/chat/.env</code></summary>

```dotenv
PORT=8002
MONGODB_URI=mongodb+srv://username:password@cluster.example.mongodb.net/orchestrai
```

</details>

<details>
<summary><b>Agent</b> · <code>backend/services/agent/.env</code></summary>

```dotenv
PORT=8003
MONGODB_URI=mongodb+srv://username:password@cluster.example.mongodb.net/orchestrai
REDIS_URL=redis://localhost:6379
CHAT_SERVICE=http://localhost:8002
AUTH_SERVICE=http://localhost:8001

GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_google_gemini_api_key
WEAVIATE_URL=https://your-cluster.weaviate.network
WEAVIATE_API_KEY=your_weaviate_api_key

AWS_REGION=your_aws_region
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY_ID=your_aws_secret_access_key
AWS_BUCKET_NAME=your_s3_bucket_name

CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
CLOUDFLARE_API_TOKEN=your_cloudflare_api_token
```

</details>

<details>
<summary><b>Billing</b> · <code>backend/services/billing/.env</code></summary>

```dotenv
PORT=8004
MONGODB_URI=mongodb+srv://username:password@cluster.example.mongodb.net/orchestrai
AUTH_SERVICE=http://localhost:8001
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

</details>

> **Note:** OpenRouter and Tavily are instantiated by the agent service, but their credentials are not read explicitly in the source. Supply any provider-required runtime configuration according to the installed SDKs and your secret-management policy. The Firebase client also uses fixed project identifiers in [`frontend/utils/firebase.js`](frontend/utils/firebase.js), so match `VITE_FIREBASE_API_KEY` to that project or adapt the config.

**3. Run everything**

```bash
cd backend
npm run dev
```

This starts Redis, all backend services and the frontend. Open **http://localhost:5173**; the API gateway listens on `http://localhost:8000`.

<details>
<summary><b>Other commands</b></summary>

<br />

```bash
npm run start:infra     # Redis only
docker compose down     # stop local infrastructure
```

**Docker images.** Build from the `backend` directory, since each Dockerfile copies shared code:

```bash
docker build -f gateway/DockerFile          -t orchestrai-gateway .
docker build -f services/auth/DockerFile    -t orchestrai-auth .
docker build -f services/chat/DockerFile    -t orchestrai-chat .
docker build -f services/agent/DockerFile   -t orchestrai-agent .
docker build -f services/billing/DockerFile -t orchestrai-billing .
```

The Compose file only provisions Redis. MongoDB and third-party integrations remain external.

</details>

<br />

## ✦ API

All routes are served through the gateway at `http://localhost:8000`. Protected routes need the Redis-backed `session` cookie created at login (the frontend sends it with `withCredentials: true`).

<details>
<summary><b>View all endpoints</b></summary>

<br />

| Method | Route                                    | Auth | Purpose                                                                                                         |
| ------ | ---------------------------------------- | :--: | --------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/`                                      |  –   | Gateway health response                                                                                         |
| `POST` | `/api/auth/login`                        |  –   | Verify a Firebase ID token and start a session. Body: `{ "token": "…" }`                                        |
| `GET`  | `/api/auth/logout`                       |  –   | Clear the session key and cookie                                                                                |
| `GET`  | `/api/me`                                |  ✓   | Current session user                                                                                            |
| `GET`  | `/api/chat/create-conversation`          |  ✓   | Create a conversation                                                                                           |
| `GET`  | `/api/chat/get-conversations`            |  ✓   | List conversations, newest first                                                                                |
| `POST` | `/api/chat/update-conversation`          |  ✓   | Rename. Body: `{ "id", "title" }`                                                                               |
| `POST` | `/api/chat/save-message`                 |  ✓   | Store a message (also used by the agent service)                                                                |
| `GET`  | `/api/chat/get-messages/:conversationId` |  ✓   | Messages for a conversation                                                                                     |
| `POST` | `/api/agent/chat`                        |  ✓   | Run an agent. Fields: `prompt`, `conversationId`, optional `agent`, optional `file` (PDF or image, up to 20 MB) |
| `POST` | `/api/billing/create`                    |  ✓   | Create a Razorpay order for `starter` or `pro`                                                                  |
| `POST` | `/api/billing/verify`                    |  ✓   | Verify payment signature and apply credits once                                                                 |

The auth service also exposes `/update-plan` and `/deduct-credits` for internal service-to-service calls. They are not gateway-protected, so restrict internal network access in deployment.

</details>

<br />

## ✦ Deployment

Pushing to `main` triggers a change-aware GitHub Actions pipeline. It builds only the Docker images whose code changed (all of them when shared code changes), rolls the matching ECS services, and ships frontend changes to S3 behind CloudFront.

```mermaid
flowchart LR
  push([Push to main]) --> filter{Changed paths}
  filter -->|backend / shared| build[Build Docker images]
  build --> ecr[(Amazon ECR)] --> ecs[Redeploy ECS services]
  filter -->|frontend| vite[Vite build]
  vite --> s3[(Amazon S3)] --> cf[Invalidate CloudFront]
```

<details>
<summary><b>Required GitHub secrets and prerequisites</b></summary>

<br />

```text
AWS_REGION               AWS_ACCOUNT_ID           AWS_ACCESS_KEY
AWS_SECRET_ACCESS_KEY    ECS_CLUSTER              GATEWAY_SERVICE
AUTH_SERVICE             CHAT_SERVICE             AGENT_SERVICE
BILLING_SERVICE          S3_BUCKET                CLOUDFRONT_DISTRIBUTION_ID
```

The workflow assumes the ECR repositories `gateway`, `auth-service`, `chat-service`, `agent-service` and `billing-service` already exist, along with the ECS cluster and services, the S3 bucket and the CloudFront distribution.

</details>

<br />

## ✦ Security

- Keep `.env` files, Firebase service-account JSON, cloud credentials and payment secrets out of version control, and use managed secret storage for ECS task definitions.
- Sessions live in Redis and are written as `httpOnly`, `secure`, `sameSite: "none"` cookies, so real browser sessions require HTTPS.
- Uploads accept PDFs and images only (20 MB limit). Treat them as untrusted and lock down the temporary upload directory.
- Keep chat, agent, billing and internal auth endpoints on a private service network, reachable only through the gateway.
- Rotate any credential that may have been committed or shared by mistake.

<br />

## ✦ Contributing

1. Fork the repo and create a focused branch.
2. Run `npm run lint` and `npm run build` in `frontend`.
3. Keep pull requests small, explain behavior changes, and include screenshots for UI updates.
4. Update this README when service contracts or deployment behavior change.

<br />

<div align="center">
  <sub>Built as an orchestration layer for practical AI work.</sub>
</div>
