export enum AppTab {
  Notes = 'NOTES',
  Compass = 'COMPASS',
  Calculator = 'CALCULATOR',
  Currency = 'CURRENCY',
}

// New Rich Note Types
export enum NoteBlockType {
  Header = 'header',
  Paragraph = 'paragraph',
  Image = 'image',
  Drawing = 'drawing',
  Collage = 'collage',
}

export interface NoteBlock {
  id: string;
  type: NoteBlockType;
  data: any;
}

export interface Note {
  id: string;
  title: string;
  blocks: NoteBlock[];
  timestamp: number;
  lastEdited: number;
}
