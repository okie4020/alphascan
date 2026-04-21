export default async function handler(req, res) {
  if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const protocol = req.headers["x-forwarded-proto"] || "http";
  const host = req.headers.host;
  const response = await fetch(`${protocol}://${host}/api/run-scans`, {
    method: "POST",
  });

  const data = await response.json();
  return res.status(200).json(data);
}