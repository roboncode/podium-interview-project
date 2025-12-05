# Podium Chat

```bash
pnpm install
cp packages/server/.env.example packages/server/.env  # Add your OPENAI_API_KEY
pnpm dev
# Open http://localhost:3000
```

---

A chat application powered by the SpaceX Agent, built with React and Mastra AI.

## Prerequisites

- Node.js >= 22.13.0
- pnpm 10.20.0 or later

## Project Structure

```
packages/
├── chat/    # React chat application (port 3000)
└── server/  # Mastra AI server (port 4111)
```

## Setup

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

**Chat** (`packages/chat/.env`):

```env
VITE_MASTRA_API_URL=http://localhost:4111
```

**Server** (`packages/server/.env`):

```env
OPENAI_API_KEY=your-openai-api-key
```

Copy the example file and add your API key:

```bash
cp packages/server/.env.example packages/server/.env
```

## Running the Application

### Start Both Services

From the root directory, run both the chat and server simultaneously:

```bash
pnpm dev
```

This starts:
- Chat application at **http://localhost:3000**
- Mastra AI server at **http://localhost:4111**

### Start Services Individually

**Chat only:**

```bash
pnpm --filter chat dev
```

**Server only:**

```bash
pnpm --filter server dev
```

## Usage

1. Open http://localhost:3000 in your browser
2. Start chatting with the SpaceX Agent
3. Use the sidebar to manage your chat history

## Tech Stack

- **Frontend**: React, TanStack Router, TanStack Query, Tailwind CSS, shadcn/ui
- **Backend**: Mastra AI, OpenAI
- **Build**: Vite, TypeScript
