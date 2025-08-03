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

class DownloadManager {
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
    return urls.map(this.startDownload);
  }
}

// Learn more at https://docs.deno.com/runtime/manual/examples/module_metadata#concepts
if (import.meta.main) {
  const DM = new DownloadManager("./downloads");
  DM.startDownloads(
    [
      "https://cdn.pixabay.com/video/2025/03/08/263305_small.mp4?download",
      "https://cdn.pixabay.com/video/2025/07/22/292827.mp4?download",
    ],
  );
}
