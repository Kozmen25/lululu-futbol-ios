export type ReadingTheme = 'day' | 'sepia' | 'night' | 'contrast';

export type ScrollMode = 'vertical' | 'horizontal' | 'book';

export type AppColorScheme = 'system' | 'light' | 'dark';

export type AnnotationTool = 'none' | 'pen' | 'highlighter' | 'note' | 'eraser';

export type LibraryFilter = 'all' | 'recent' | 'favorites' | 'annotated' | 'encrypted';

export type LibrarySort = 'lastOpened' | 'addedAt' | 'title' | 'progress';

export interface PdfDocumentItem {
  id: string;
  title: string;
  fileName: string;
  uri: string;
  sizeBytes: number;
  pageCount: number;
  currentPage: number;
  folderId: string | null;
  isFavorite: boolean;
  isEncrypted: boolean;
  isSample?: boolean;
  coverColor: string;
  coverAccent: string;
  addedAt: number;
  lastOpenedAt: number;
  annotationCount: number;
  bookmarkCount: number;
}

export interface FolderItem {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: number;
}

export interface BookmarkItem {
  id: string;
  page: number;
  title: string;
  createdAt: number;
}

export interface StrokePoint {
  x: number; // Normalized 0..1 relative to page width
  y: number; // Normalized 0..1 relative to page height
}

export interface AnnotationStroke {
  id: string;
  page: number;
  tool: 'pen' | 'highlighter';
  color: string;
  width: number; // Relative to a 1000px reference page width
  opacity: number;
  points: StrokePoint[];
  createdAt: number;
}

export interface StickyNoteItem {
  id: string;
  page: number;
  x: number; // Normalized 0..1
  y: number; // Normalized 0..1
  text: string;
  color: string;
  createdAt: number;
  updatedAt: number;
}

export interface DocumentAnnotations {
  strokes: AnnotationStroke[];
  notes: StickyNoteItem[];
  bookmarks: BookmarkItem[];
}

export interface OutlineNode {
  id: string;
  title: string;
  page: number | null;
  children: OutlineNode[];
}

export interface SearchMatchItem {
  page: number;
  matchIndex: number;
  snippet: string;
}

export interface ReaderSettings {
  appTheme: AppColorScheme;
  readingTheme: ReadingTheme;
  scrollMode: ScrollMode;
  keepAwake: boolean;
  autoHideChrome: boolean;
  showPageBadge: boolean;
}

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  appTheme: 'system',
  readingTheme: 'day',
  scrollMode: 'vertical',
  keepAwake: true,
  autoHideChrome: true,
  showPageBadge: true,
};

export const EMPTY_ANNOTATIONS: DocumentAnnotations = {
  strokes: [],
  notes: [],
  bookmarks: [],
};
