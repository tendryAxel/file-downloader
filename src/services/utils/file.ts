export const pathEqualAbsPath = (path: string, absPath: string) => {
  const relativePathStartWith = "./";
  if (path.startsWith(relativePathStartWith)) {
    return absPath.endsWith(path.substring(relativePathStartWith.length));
  }
  return path.startsWith(absPath);
};
