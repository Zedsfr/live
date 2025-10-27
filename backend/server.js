const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const server = http.createServer((req, res) => {
  if (req.url === "/" || req.url === "/chat") {
    fs.readFile(path.join(__dirname, "../index.html"), (err, data) => {
      if (err) return res.end("Erreur serveur");
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(data);
    });
  } else {
    res.writeHead(404); res.end("Page non trouvée");
  }
});

const wss = new WebSocket.Server({ server });

const clients = new Map(); // socket => { username, blocked: Set }

wss.on("connection", (socket) => {
  clients.set(socket, { username: null, blocked: new Set() });

  socket.on("message", (msg) => {
    try {
      const data = JSON.parse(msg.toString());
      const clientData = clients.get(socket);

      if (data.type === "login") {
        clientData.username = data.username;
        socket.send(JSON.stringify({ from: "Serveur", text: `Bienvenue ${data.username}` }));
      } 
      else if (data.type === "block" && data.target) {
        clientData.blocked.add(data.target);
        socket.send(JSON.stringify({ from: "Serveur", text: `Tu as bloqué ${data.target}` }));
      }
      else if (data.type === "unblock" && data.target) {
        clientData.blocked.delete(data.target);
        socket.send(JSON.stringify({ from: "Serveur", text: `Tu as débloqué ${data.target}` }));
      } 
      else if (data.from && data.text) {
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            const cData = clients.get(client);
            if (!cData.blocked.has(data.from)) {
              client.send(JSON.stringify({ from: data.from, text: data.text }));
            }
          }
        });
      }
    } catch (e) { console.error(e); }
  });

  socket.on("close", () => { clients.delete(socket); });
});

server.listen(4600, () => console.log("Serveur prêt sur http://localhost:4600"));
