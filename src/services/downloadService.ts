import { DownloadManager } from "../../downloader/downloadManager.ts";
import { fileModelRepository } from "../repository/fileRepoository.ts";

export const downloadManager = new DownloadManager(
  "./downloads",
  fileModelRepository,
);
