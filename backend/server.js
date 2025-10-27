// backend/server.js
const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

// === 1️⃣ Serveur HTTP pour servir ton index.html ===
const httpServer = http.createServer((req, res) => {
  if (req.url === "/" || req.url === "/chat") {
    const filePath = path.join(__dirname, "../index.html");
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end("Erreur serveur");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(data);
    });
  } else {
    res.writeHead(404);
    res.end("Page non trouvée");
  }
});

// === 2️⃣ Lancer le serveur HTTP ===
const PORT = 4600;
httpServer.listen(PORT, () => {
  console.log(`✅ Serveur HTTP prêt sur : http://localhost:${PORT}/chat`);
});

// === 3️⃣ Attacher un serveur WebSocket au serveur HTTP ===
const wss = new WebSocket.Server({ server: httpServer });

wss.on("connection", (socket) => {
  console.log("💬 Un client est connecté !");

  socket.on("message", (msg) => {
    console.log("📩 Message reçu :", msg.toString());

    // Répète le message à tous les autres clients connectés
    wss.clients.forEach((client) => {
      if (client !== socket && client.readyState === WebSocket.OPEN) {
        client.send(msg.toString());
      }
    });
  });
});

// === 4️⃣ Envoyer un message à tous les clients depuis le terminal ===
process.stdin.on("data", (data) => {
  const message = data.toString().trim();
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(`🖥️ Admin: ${message}`);
    }
  });
});
