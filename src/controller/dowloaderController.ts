import express from "express";

import { downloadManager } from "../services/downloadService.ts";

const router = express.Router();

router.post("/", (req, res) => {
  res.send(downloadManager.startDownload(req.body.url));
});

router.get("/", (_req, res) => {
  res.send(downloadManager.downloads);
});

router.get("/:id", (req, res) => {
  res.send(downloadManager.findById(req.params.id));
});

export default router;
