import { fileURLToPath } from "node:url";
import express from "express";

const app = express();
const port = Number(process.env.PORT) || 3000;

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  app.listen(port, () => {
    console.log(`api listening on ${port}`);
  });
}

export { app };
