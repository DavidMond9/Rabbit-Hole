export type TopicCategory = "Science" | "Technology" | "Culture" | "History" | "Nature" | "Ideas";
export interface MapNode {
  id: string;
  parentId: string | null;
  title: string;
  description: string;
  sourceUrl: string | null;
  x: number;
  y: number;
}
export interface TopicMap {
  id: string;
  title: string;
  description: string;
  category: TopicCategory;
  isPublic: boolean;
  isOwner: boolean;
  author: string;
  createdAt: string;
  updatedAt: string;
  remixOf: string | null;
  nodes: MapNode[];
}
export interface MapSummary extends Omit<TopicMap, "nodes"> {
  nodeCount: number;
  previewTitles?: string[];
}
export interface TopicSuggestion {
  title: string;
  description: string;
  sourceUrl: string;
}
