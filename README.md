# Transcript MCP Server

Fetches YouTube transcripts via MCP, for use with Claude.ai.

## Deploy to Vercel

### 1. Create GitHub repo
- Go to github.com → New repository
- Name it `transcript-mcp`
- Upload these files (or push via Git)

### 2. Deploy on Vercel
- Go to vercel.com → Add New Project
- Import your GitHub repo
- Framework Preset: **Other**
- No environment variables needed
- Click Deploy

### 3. Get your URL
After deploy, Vercel gives you a URL like:
`https://transcript-mcp-xxxx.vercel.app`

Your MCP endpoint will be:
`https://transcript-mcp-xxxx.vercel.app/mcp`

### 4. Connect to Claude.ai
- Go to Claude.ai → Settings → Integrations
- Add MCP Server
- Paste your URL: `https://transcript-mcp-xxxx.vercel.app/mcp`
- Name it: "Transcript Fetcher"

## Usage

Once connected, just say:
- "Fetch the transcript from this YouTube video: [url]"
- "Get the transcript and grade it for grace theology"
- "Pull this transcript and clean it up for an article"

## Tool

**fetch_transcript(url)**
- Accepts full YouTube URLs or video IDs
- Returns full transcript text with word count
- Works on any public video with captions enabled
