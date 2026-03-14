import http from "node:http";

export interface RpcBridgeOptions {
  port?: number;
}

export function startRpcBridge(options: RpcBridgeOptions = {}): http.Server {
  const port = options.port ?? 8787;
  const server = http.createServer((req, res) => {
    if (req.method !== "POST" || req.url !== "/rpc") {
      res.writeHead(404).end("Not found");
      return;
    }

    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString("utf8");
    });
    req.on("end", () => {
      try {
        const payload = JSON.parse(body) as { id?: unknown; method?: unknown };
        const response = {
          jsonrpc: "2.0",
          id: payload.id ?? null,
          result: {
            ok: true,
            echoMethod: payload.method ?? null
          }
        };
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify(response));
      } catch (error) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: null,
            error: {
              code: -32700,
              message: `Parse error: ${String(error)}`
            }
          })
        );
      }
    });
  });

  server.listen(port);
  return server;
}
