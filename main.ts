// @ts-types="npm:@types/express@4.17.15"
import express from "express";
// @ts-types="npm:@types/express-ws"
import expressWs from "express-ws";

import downloaderController from "./src/controller/dowloaderController.ts";
import { downloadManager } from "./src/services/downloadService.ts";
import videoController from "./src/controller/videoController.ts";
import setup from "./setup.ts";

const port = 8000;

const app = expressWs(express()).app;
app.use(express.json());
app.set("view engine", "pug");

setup();

if (import.meta.main) {
  app.use("/downloads", downloaderController);
  app.use("/videos", videoController);

  app.ws("/ws", (ws, _req) => {
    ws.on("message", function (msg) {
      this.send(msg);
    });
    downloadManager.sendProgression = (progression: string) => {
      ws.send(progression);
    };
    console.log("socket", "Client connected!");
  });

  app.get("/render/:id", (req, res) => {
    res.render(
      "index",
      {
        src: `${req.url.split("/render")[0]}/videos/${req.params.id}`,
      },
    );
  });

  app.listen(port);
  console.log(`Server is running on http://localhost:` + port);
}
