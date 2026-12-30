
const http = require("http");

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const API_VERSION = process.env.GRAPH_API_VERSION || "v26.0";

async function sendReply(to, message) {
  const response = await fetch(
    `https://graph.facebook.com/${API_VERSION}/${PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: { body: message }
      })
    }
  );

  const result = await response.json();
  console.log("WhatsApp reply result:", result);
}

async function handleWebhook(data) {
  console.log("WEBHOOK:", JSON.stringify(data, null, 2));
  const entries = data.entry || [];

  for (const entry of entries) {
    for (const change of entry.changes || []) {
      const messages = change.value?.messages || [];

      for (const message of messages) {
        if (message.type === "text") {
          const sender = message.from;

          await sendReply(
            sender,
            "Hello! 👋 Thanks for messaging BOB MD. Your message has been received. How can I help you today?"
          );
        }
      }
    }
  }
}

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url.startsWith("/webhook")) {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (
      url.searchParams.get("hub.mode") === "subscribe" &&
      url.searchParams.get("hub.verify_token") === VERIFY_TOKEN
    ) {
      res.writeHead(200);
      return res.end(url.searchParams.get("hub.challenge"));
    }

    res.writeHead(403);
    return res.end("Verification failed");
  }

  if (req.method === "POST" && req.url === "/webhook") {
    let body = "";

    req.on("data", chunk => body += chunk);

    req.on("end", () => {
      res.writeHead(200);
      res.end("EVENT_RECEIVED");

      try {
        handleWebhook(JSON.parse(body)).catch(error => {
          console.error("Webhook error:", error.message);
        });
      } catch (error) {
        console.error("Invalid webhook JSON:", error.message);
      }
    });

    return;
  }

  res.writeHead(200);
  res.end("BOB MD is running!");
});

server.listen(PORT, () => {
  console.log(`BOB MD is running on port ${PORT}`);
});
