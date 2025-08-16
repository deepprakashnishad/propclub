export interface Content {
  id?: string;
  subtopic: string;
  topicLevel: string;
  type: 'video' | 'article' | 'ai_text' | 'question';
  source?: string;
  parentContent?: string; // ID reference
  urls?: { title: string; description?: string; url: string }[];
  text?: string;
  language?: string;
  estimatedTimeMin?: number;
  assets?: {
    imgs: any[];
    vids: any[];
    pdfs: any[];
  };
  childContents?: Content[]; // Used when fetching nested structure
}

export interface ContentNode {
  id: string;
  subtopic: string;
  children?: ContentNode[];
  data: Content;
}
