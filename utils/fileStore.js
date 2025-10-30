// utils/fileStore.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to the data file
const dataDir = path.join(__dirname, "../data");
const filePath = path.join(dataDir, "reviews.json");

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Helper: Read JSON safely
export const readReviews = async () => {
  try {
    if (!fs.existsSync(filePath)) {
      await fs.promises.writeFile(filePath, "[]");
      return [];
    }

    const data = await fs.promises.readFile(filePath, "utf-8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error("Error reading reviews:", err);
    return [];
  }
};

// Helper: Write JSON safely
export const writeReviews = async (reviews) => {
  try {
    const tempFilePath = `${filePath}.tmp`;
    await fs.promises.writeFile(tempFilePath, JSON.stringify(reviews, null, 2));
    await fs.promises.rename(tempFilePath, filePath);
  } catch (err) {
    console.error("Error writing reviews:", err);
    throw new Error("Failed to save reviews.");
  }
};

// Helper: Find review by ID
export const findReviewById = async (id) => {
  const reviews = await readReviews();
  return reviews.find((r) => r.id === id);
};

// Helper: Delete review by ID
export const deleteReviewById = async (id) => {
  const reviews = await readReviews();
  const updated = reviews.filter((r) => r.id !== id);
  await writeReviews(updated);
  return updated.length < reviews.length;
};
