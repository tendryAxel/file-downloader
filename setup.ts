import { fileModelRepository } from "./src/repository/fileRepoository.ts";
import { downloadManager } from "./src/services/downloadService.ts";

const setup = async () => {
  await fileModelRepository.setup();
  await downloadManager.setup();
  downloadManager.syncLocalDownloadWithDatabase();
};

export default setup;
