// @ts-types="npm:@types/express@4.17.15"
import express from "express";
// @ts-types="npm:@types/express-ws"
import expressWs from "express-ws";

import { DownloadManager } from "./downloader/downloadManager.ts";

const app = expressWs(express()).app;
app.use(express.json());

if (import.meta.main) {
  const DM = new DownloadManager("./downloads");

  app.post("/", (req, res) => {
    res.send(DM.startDownload(req.body.url));
  });

  app.get("/downloads", (_req, res) => {
    res.send(DM.downloads);
  });

  app.get("/:id", (req, res) => {
    res.send(DM.findById(req.params.id));
  });

  app.ws("/ws", (ws, _req) => {
    ws.on("message", function (msg) {
      this.send(msg);
    });
    DM.sendProgression = (progression: string) => ws.send(progression);
    console.log("socket", "Client connected!");
  });

  const port = 8000;
  app.listen(port);

  console.log(`Server is running on http://localhost:` + port);
}
