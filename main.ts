import { DownloadManager } from "./downloader/downloadManager.ts";

if (import.meta.main) {
  const DM = new DownloadManager("./downloads");

  DM.startDownloads(
    [
      "https://cdn.pixabay.com/video/2025/03/08/263305_small.mp4?download",
      "https://cdn.pixabay.com/video/2025/07/22/292827.mp4?download",
    ],
  );
}
