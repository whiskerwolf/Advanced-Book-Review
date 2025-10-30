// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";
import path from "path";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Example route
app.get("/", (req, res) => {
  res.send("Book Review API is running 🚀");
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
