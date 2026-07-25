import express from "express";
import cors from "cors";
import { errorHandler } from "./middlewares/error/error.middleware.js";
import { connectDB } from "./configs/db.js";
import { APIS } from "./routes/index.route.js";
const app = express();
const PORT = 5000;
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

connectDB();
app.use("/api", APIS);
app.get("/", (req, res) => {
  res.send("Welcome to Community Platform BE");
});
app.use(errorHandler);
app.listen(PORT, () => {
  console.log(`Example app listening on port ${PORT}`)
})