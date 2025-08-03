// @ts-types="npm:@types/express@4.17.15"
import express from "express";

import { DownloadManager } from "./downloader/downloadManager.ts";

const app = express();
app.use(express.json());

if (import.meta.main) {
  const DM = new DownloadManager("./downloads");

  app.post("/", (req, res) => {
    const url = req.body.url;
    res.send("Start downloading for " + url);
    DM.startDownload(url);
  });

  app.get("/downloads", (_req, res) => {
      res.send(DM.downloads);
  })

  app.listen(8000);
  console.log(`Server is running on http://localhost:8000`);
}
