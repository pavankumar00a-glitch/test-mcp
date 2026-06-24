const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StreamableHTTPServerTransport } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
const express = require("express");

const app = express();
app.use(express.json());

function buildServer() {
  const server = new McpServer({ name: "test-mcp", version: "1.0.0" });
  server.tool("echo", "Echoes back input", { text: "string" }, async ({ text }) => ({
    content: [{ type: "text", text: `Echo: ${text}` }]
  }));
  return server;
}

app.post("/mcp", async (req, res) => {
  const server = buildServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined // stateless mode — new session per request
  });
  res.on("close", () => {
    transport.close();
    server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`test-mcp listening on ${port}`));
