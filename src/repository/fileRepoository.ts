import { FileModel } from "./models/fileModel.ts";
import { Repository } from "./connection.ts";

export const fileModelRepository = new Repository<FileModel>("file");
