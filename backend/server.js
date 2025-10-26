// Simple WebSocket

const WebSocket = require("ws")

const server = new WebSocket.Server({
    host: "localhost",
    port: 4600
});

console.log("Server is Ready!");

server.on("connection", (socket) => {

client = socket;

    console.log("Someone is connected!");

    socket.on("message", (message) => {

        console.log("Client:", message.toString());

    });
});

process.stdin.on("data", (data)=>{
    console.log(data.toString());

    client.send(data.toString().trim()); 
});