export class FileModel {
  id!: string;
  url!: string;
  localPath?: string;

  constructor(init?: Partial<FileModel>) {
    Object.assign(this, init);
  }
}
