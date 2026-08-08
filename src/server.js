import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import { errorHandler } from "./middlewares/error/error.middleware.js";
import { connectDB } from "./configs/db.js";
import { APIS } from "./routes/index.route.js";
import initSocket from "./socket/socket.js";
import { env } from "./configs/env.js";

const app = express();
const PORT = env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    credentials: true,
  },
});

app.set("io", io);

app.use(
  cors({
    origin: "*",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

connectDB();
initSocket(io);

app.use("/api", APIS);

app.get("/", (req, res) => {
  res.send("Welcome to Community Platform BE");
});

app.use(errorHandler);

server.listen(PORT, () => {
  console.log(`Example app listening on port ${PORT}`);
});