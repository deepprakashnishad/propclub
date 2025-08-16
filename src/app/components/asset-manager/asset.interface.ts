export interface Asset {
  downloadUrl: string;
  name?: string;
  size?: number;
  type?: string;
}

export interface AssetCollection {
  pdfs?: Asset[];
  imgs?: Asset[];
  vids?: Asset[];
}