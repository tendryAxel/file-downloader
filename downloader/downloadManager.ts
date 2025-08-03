import { Downloader } from "nodejs-file-downloader";

class DownloadFile {
  url: string;
  progression: number;

  constructor(url: string) {
    this.url = url;
    this.progression = 0;
  }

  static fromDownload(url: string, downloadDirectory: string) {
    const downloadFile = new DownloadFile(url);
    new Downloader({
      url,
      directory: downloadDirectory,
      onProgress: (
        percentage: string,
        _chunk: object,
        _remainingSize: number,
      ) => {
        console.log("url: ", url, " - ", percentage, " %");
        downloadFile.progression = Number(percentage);
      },
    }).download();

    return downloadFile;
  }
}

export class DownloadManager {
  downloads: DownloadFile[];
  downloadDirectory: string;

  constructor(downloadDirectory: string) {
    this.downloads = [];
    this.downloadDirectory = downloadDirectory;
  }

  startDownload(url: string) {
    const downloadFile = DownloadFile.fromDownload(url, this.downloadDirectory);
    this.downloads.push(downloadFile);
    return downloadFile;
  }

  startDownloads(urls: string[]) {
    return urls.map((url) => this.startDownload(url));
  }
}
