import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { YoutubeTranscript } from "youtube-transcript";
import { createServer } from "http";
import { z } from "zod";

function createMcpServer() {
  const server = new McpServer({
    name: "transcript-fetcher",
    version: "1.0.0",
  });

  server.tool(
    "fetch_transcript",
    {
      url: z
        .string()
        .describe(
          "YouTube video URL (e.g. https://www.youtube.com/watch?v=XXXX) or just the video ID"
        ),
    },
    async ({ url }) => {
      try {
        // Accept full URL or bare video ID
        let videoId = url.trim();

        // Extract ID from various YouTube URL formats
        const patterns = [
          /[?&]v=([a-zA-Z0-9_-]{11})/,
          /youtu\.be\/([a-zA-Z0-9_-]{11})/,
          /\/embed\/([a-zA-Z0-9_-]{11})/,
          /\/shorts\/([a-zA-Z0-9_-]{11})/,
        ];

        for (const pattern of patterns) {
          const match = url.match(pattern);
          if (match) {
            videoId = match[1];
            break;
          }
        }

        const transcript = await YoutubeTranscript.fetchTranscript(videoId);

        if (!transcript || transcript.length === 0) {
          return {
            content: [
              {
                type: "text",
                text: "No transcript found for this video. It may not have captions enabled.",
              },
            ],
          };
        }

        // Join all transcript segments into clean readable text
        const fullText = transcript
          .map((segment) => segment.text.trim())
          .filter(Boolean)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();

        const wordCount = fullText.split(/\s+/).length;

        return {
          content: [
            {
              type: "text",
              text: `TRANSCRIPT (${wordCount} words)\nSource: ${url}\n\n${fullText}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error fetching transcript: ${error.message}. Make sure the video is public and has captions available.`,
            },
          ],
        };
      }
    }
  );

  return server;
}

// Vercel serverless handler (ESM default export)
export default async function handler(req, res) {
  if (req.method === "GET" && req.url === "/") {
    res.status(200).json({ status: "Transcript MCP Server running" });
    return;
  }

  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless mode
  });

  res.on("close", () => {
    transport.close();
    server.close();
  });

  await server.connect(transport);

  // Parse body if not already parsed
  if (!req.body && req.method === "POST") {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    req.body = JSON.parse(Buffer.concat(chunks).toString());
  }

  await transport.handleRequest(req, res, req.body);
}
