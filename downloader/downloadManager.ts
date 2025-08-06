import { randomUUID } from "node:crypto";
import { Downloader } from "nodejs-file-downloader";
import { downloadManager } from "../src/services/downloadService.ts";
import { Repository } from "../src/repository/connection.ts";
import { FileModel } from "../src/repository/models/fileModel.ts";
import { fileModelRepository } from "../src/repository/fileRepoository.ts";
import { SetupAble } from "../src/utils.ts";
import { walk } from "https://deno.land/std@0.224.0/fs/walk.ts";
import { findByDownloadedFile } from "../src/services/fileService.ts";

class DownloadFile {
  id: string;
  url?: string;
  progression: number;
  localFilePath?: string;

  constructor(url?: string) {
    this.id = randomUUID();
    this.url = url;
    this.progression = 0;
  }

  static fromDownload(
    url: string,
    downloadDirectory: string,
    fileRepository: Repository<FileModel>,
    sendProgression?: (progression: string) => void,
  ): DownloadFile {
    const downloadFile = new DownloadFile(url);
    new Downloader({
      url,
      directory: downloadDirectory,
      onProgress: (
        percentage: string,
        _chunk: object,
        _remainingSize: number,
      ) => {
        if (sendProgression) {
          sendProgression(`${downloadFile.id} - ${percentage}`);
        } else {
          console.warn("send progression function not set");
        }
        console.log("url: ", url, " - ", percentage, " %");
        downloadFile.progression = Number(percentage);
      },
    })
      .download()
      .then((e) => {
        downloadFile.localFilePath = e.filePath ??
          downloadManager.downloadDirectory;
        fileRepository.save({
          ...downloadFile,
          localPath: downloadFile.localFilePath,
        });
      })
      .catch((r) => {
        console.error("downloadFile failed to download directory. Error: ", r);
      });

    return downloadFile;
  }

  static fromLocalFile(localPath: string): DownloadFile {
    const downloadFile = new DownloadFile();
    downloadFile.localFilePath = localPath;
    downloadFile.progression = 100;
    return downloadFile;
  }
}

export class DownloadManager implements SetupAble {
  downloads: DownloadFile[];
  downloadDirectory: string;
  sendProgression?: (progression: string) => void;
  fileRepository: Repository<FileModel>;

  constructor(
    downloadDirectory: string,
    fileRepository: Repository<FileModel>,
    sendProgression?: (progression: string) => void,
  ) {
    this.downloads = [];
    this.downloadDirectory = downloadDirectory;
    this.sendProgression = sendProgression;
    this.fileRepository = fileRepository;
  }

  async setup() {
    this.downloads = this.fileRepository.findAll().map(fileToDownloadFile);
    await Promise.resolve().then(() => {});
  }

  async fetchLocalDownloadFile() {
    const filesScanned: DownloadFile[] = [];
    for await (const dirEntry of walk(this.downloadDirectory)) {
      if (dirEntry.isFile) {
        filesScanned.push(DownloadFile.fromLocalFile(dirEntry.path));
      }
    }
    return filesScanned;
  }

  syncLocalDownloadWithDatabase() {
    this.fetchLocalDownloadFile().then((files) => {
      files.forEach((file) => {
        if (!file.localFilePath) return;

        const correspondingFiles = findByDownloadedFile(file.localFilePath);
        if (correspondingFiles.length === 0) {
          fileModelRepository.save(file).catch((e) => console.error(e));
        } else if (correspondingFiles.length >= 0) {
          return;
        }
      });
    });
  }

  startDownload(url: string) {
    const downloadFile = DownloadFile.fromDownload(
      url,
      this.downloadDirectory,
      this.fileRepository,
      this.sendProgression,
    );
    fileModelRepository.save({
      url: downloadFile.url,
      id: downloadFile.id,
      localPath: downloadFile.localFilePath,
    });
    return downloadFile;
  }

  startDownloads(urls: string[]) {
    return urls.map((url) => this.startDownload(url));
  }

  findById(id: string) {
    return fileModelRepository.findById(id);
  }

  getById(id: string) {
    const downloadFile = this.findById(id);
    if (!downloadFile) {
      throw new Error("downloadFile not found");
    }
    return downloadFile;
  }

  getDownloads() {
    this.downloads = fileModelRepository.findAll().map(fileToDownloadFile);
    return this.downloads;
  }
}

const fileToDownloadFile = (file: FileModel): DownloadFile => {
  return {
    id: file.id,
    url: file.url,
    localFilePath: file.localPath,
    progression: 100,
  };
};
