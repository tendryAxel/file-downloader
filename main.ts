import { Downloader } from "nodejs-file-downloader";

const download = async () => {
  const downloader = new Downloader({
    url: "https://cdn.pixabay.com/video/2025/03/08/263305_small.mp4?download",
    directory: "./downloads",
    onProgress: function (percentage, chunk, remainingSize) {
      console.log("% ", percentage);
      console.log("Current chunk of data: ", chunk);
      console.log("Remaining bytes: ", remainingSize);
    },
  });
  try {
    await downloader.download();
    console.log("All done");
  } catch (error) {
    console.log("Download failed", error);
  }
};

// Learn more at https://docs.deno.com/runtime/manual/examples/module_metadata#concepts
if (import.meta.main) {
  download().then(() => {
    console.log("Download done");
  });
}
