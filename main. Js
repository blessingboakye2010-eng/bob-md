const http = require("http");

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

const server = http.createServer((req, res) => {
  if (req.url.startsWith("/webhook") && req.method === "GET") {
    const url = new URL(req.url, `http://${req.headers.host}`);

    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");

    if (mode === "subscribe" && token === VERIFY_TOKEN) {
      res.writeHead(200);
      return res.end(challenge);
    }

    res.writeHead(403);
    return res.end("Verification failed");
  }

  if (req.url === "/webhook" && req.method === "POST") {
    let body = "";

    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      console.log("WhatsApp event received:", body);
      res.writeHead(200);
      res.end("EVENT_RECEIVED");
    });

    return;
  }

  res.writeHead(200);
  res.end("BOB MD is running!");
});

server.listen(PORT, () => {
  console.log(`BOB MD running on port ${PORT}`);
});
