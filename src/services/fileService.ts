import { fileModelRepository } from "../repository/fileRepoository.ts";
import { pathEqualAbsPath } from "./utils/file.ts";

export const findByDownloadedFile = (path: string) => {
  return fileModelRepository.findAll().filter((file) => {
    if (!file.localPath) return false;

    if (pathEqualAbsPath(file.localPath, path)) {
      return true;
    }
    if (pathEqualAbsPath(path, file.localPath)) {
      return true;
    }

    return file.localPath == path;
  });
};
