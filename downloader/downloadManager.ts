import { randomUUID } from "node:crypto";
import { Downloader } from "nodejs-file-downloader";

class DownloadFile {
  id: string;
  url: string;
  progression: number;

  constructor(url: string) {
    this.id = randomUUID();
    this.url = url;
    this.progression = 0;
  }

  static fromDownload(
    url: string,
    downloadDirectory: string,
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
    }).download();

    return downloadFile;
  }

  eqId(id: string) {
    return id === this.id;
  }
}

export class DownloadManager {
  downloads: DownloadFile[];
  downloadDirectory: string;
  sendProgression?: (progression: string) => void;

  constructor(
    downloadDirectory: string,
    sendProgression?: (progression: string) => void,
  ) {
    this.downloads = [];
    this.downloadDirectory = downloadDirectory;
    this.sendProgression = sendProgression;
  }

  startDownload(url: string) {
    const downloadFile = DownloadFile.fromDownload(
      url,
      this.downloadDirectory,
      this.sendProgression,
    );
    this.downloads.push(downloadFile);
    return downloadFile;
  }

  startDownloads(urls: string[]) {
    return urls.map((url) => this.startDownload(url));
  }

  findById(id: string) {
    return this.downloads.find((downloadFile) => downloadFile.eqId(id));
  }
}
