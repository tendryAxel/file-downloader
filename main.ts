// @ts-types="npm:@types/express@4.17.15"
import express from "express";

import { DownloadManager } from "./downloader/downloadManager.ts";

const app = express();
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

  const port = 8001;
  app.listen(port);

  Deno.serve((req) => {
    if (req.headers.get("upgrade") != "websocket") {
      return new Response(null, { status: 426 });
    }

    const { socket, response } = Deno.upgradeWebSocket(req);

    socket.addEventListener("open", () => {
      console.log("a client connected!");
    });

    socket.addEventListener("message", (event) => {
      const message: string = event.data;
      if (message === "ping") {
        socket.send("pong");
      }

      const idPrefix = "id: ";
      if (message.startsWith(idPrefix)) {
        socket.send(
          DM.findById(message.slice(idPrefix.length, message.length))?.progression
            ?.toString() ?? "not found",
        );
      }
    });

    return response;
  });

  console.log(`Server is running on http://localhost:` + port);
}
