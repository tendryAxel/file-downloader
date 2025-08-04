import express from "express";

import { downloadManager } from "../services/downloadService.ts";
import * as fs from "node:fs";

const router = express.Router();

router.get("/:id", (req, res) => {
  const { localFilePath } = downloadManager.getById(req.params.id);
  if (!localFilePath) {
    throw new Error("no localFilePath found");
  }
  const stat = fs.statSync(localFilePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  if (!range) {
    // No range header present -> send entire video
    res.writeHead(200, {
      "Content-Length": fileSize,
      "Content-Type": "video/mp4",
    });
    fs.createReadStream(localFilePath).pipe(res);
  } else {
    // Parse Range header
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunkSize = end - start + 1;

    const stream = fs.createReadStream(localFilePath, { start, end });
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${fileSize}`,
      "Accept-Ranges": "bytes",
      "Content-Length": chunkSize,
      "Content-Type": "video/mp4",
    });
    stream.pipe(res);
  }
});

export default router;
