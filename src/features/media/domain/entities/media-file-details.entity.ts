export type MediaFileDetails = {
  fileId: string;
  url: string;
  filePath: string;
  type: "file" | "file-version";
  mime: string | null;
};