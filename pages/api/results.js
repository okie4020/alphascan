import fs from "fs";
import path from "path";

export default function handler(req, res) {
  try {
    const filePath = path.join("/tmp", "alphascan-results.json");
    if (!fs.existsSync(filePath)) {
      return res.status(200).json({ date: null, results: null });
    }
    const raw = fs.readFileSync(filePath, "utf8");
    const data = JSON.parse(raw);
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}