import React, { useState, useEffect, useCallback, useRef, useReducer } from 'react';
import { Note, NoteBlock, NoteBlockType } from '../types';
import { AddIcon } from './icons/AddIcon';
import { BackIcon } from './icons/BackIcon';
import { BoldIcon } from './icons/BoldIcon';
import { CollageIcon } from './icons/CollageIcon';
import { DrawingIcon } from './icons/DrawingIcon';
import { HeadingIcon } from './icons/HeadingIcon';
import { ImageIcon } from './icons/ImageIcon';
import { ItalicIcon } from './icons/ItalicIcon';
import { ParagraphIcon } from './icons/ParagraphIcon';
import { TrashIcon } from './icons/TrashIcon';
import { UnderlineIcon } from './icons/UnderlineIcon';

const LOCAL_STORAGE_KEY = 'wenotes-v2';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

type NotesAction = 
  | { type: 'SET_NOTES'; payload: Note[] }
  | { type: 'ADD_NOTE'; payload: Note }
  | { type: 'UPDATE_NOTE'; payload: { id: string; title: string; blocks: NoteBlock[] } }
  | { type: 'DELETE_NOTE'; payload: { id: string } }

const notesReducer = (state: Note[], action: NotesAction): Note[] => {
  switch (action.type) {
    case 'SET_NOTES':
      return action.payload;
    case 'ADD_NOTE':
      return [action.payload, ...state];
    case 'UPDATE_NOTE':
      return state.map(note =>
        note.id === action.payload.id
          ? { ...note, title: action.payload.title, blocks: action.payload.blocks, lastEdited: Date.now() }
          : note
      );
    case 'DELETE_NOTE':
      return state.filter(note => note.id !== action.payload.id);
    default:
      return state;
  }
};

// --- Main Notes Component ---
const Notes: React.FC = () => {
  const [notes, dispatch] = useReducer(notesReducer, []);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedNotes = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedNotes) {
        dispatch({ type: 'SET_NOTES', payload: JSON.parse(savedNotes) });
      }
    } catch (error) {
      console.error("Failed to load notes from localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notes));
    } catch (error) {
      console.error("Failed to save notes to localStorage", error);
    }
  }, [notes]);

  const handleAddNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'Untitled Note',
      blocks: [{ id: Date.now().toString(), type: NoteBlockType.Paragraph, data: { html: '' } }],
      timestamp: Date.now(),
      lastEdited: Date.now(),
    };
    dispatch({ type: 'ADD_NOTE', payload: newNote });
    setActiveNoteId(newNote.id);
  };

  const handleSelectNote = (id: string) => {
    setActiveNoteId(id);
  };
  
  const handleDeleteNote = (id: string) => {
    dispatch({type: 'DELETE_NOTE', payload: {id}});
  }

  const handleUpdateNote = (id: string, title: string, blocks: NoteBlock[]) => {
    dispatch({ type: 'UPDATE_NOTE', payload: { id, title, blocks } });
  };
  
  const activeNote = notes.find(n => n.id === activeNoteId);

  return (
    <div className="flex flex-col h-full space-y-4 relative overflow-hidden">
      {activeNote ? (
        <NoteEditor
          key={activeNote.id}
          note={activeNote}
          onUpdate={handleUpdateNote}
          onBack={() => setActiveNoteId(null)}
        />
      ) : (
        <NoteList
          notes={notes}
          onSelectNote={handleSelectNote}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
        />
      )}
    </div>
  );
};

// --- NoteList: Shows all notes ---
const NoteList: React.FC<{
  notes: Note[],
  onSelectNote: (id: string) => void,
  onAddNote: () => void,
  onDeleteNote: (id: string) => void,
}> = ({ notes, onSelectNote, onAddNote, onDeleteNote }) => (
  <div className="h-full flex flex-col">
     <div className="flex justify-between items-center mb-4">
      <h2 className="text-xl font-bold text-text-primary">My Notes</h2>
      <button onClick={onAddNote} className="flex items-center gap-2 px-4 py-2 bg-accent text-white font-semibold rounded-lg hover:bg-indigo-500 transition-colors">
        <AddIcon /> New Note
      </button>
    </div>
    <div className="flex-1 overflow-y-auto space-y-3 pr-2">
      {notes.length === 0 ? (
        <p className="text-center text-text-secondary mt-8">No notes yet. Create one!</p>
      ) : (
        notes.map(note => (
          <div key={note.id} className="bg-secondary p-4 rounded-lg shadow-md transition-transform hover:scale-[1.02] cursor-pointer group" >
            <div onClick={() => onSelectNote(note.id)}>
              <h3 className="text-lg font-bold text-text-primary truncate">{note.title}</h3>
              <p className="text-xs text-text-secondary mt-2">
                Last edited: {new Date(note.lastEdited).toLocaleString()}
              </p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); onDeleteNote(note.id); }} className="absolute top-2 right-2 text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <TrashIcon />
            </button>
          </div>
        ))
      )}
    </div>
  </div>
);

// --- NoteEditor: The main editor interface ---
const NoteEditor: React.FC<{
  note: Note,
  onUpdate: (id: string, title: string, blocks: NoteBlock[]) => void,
  onBack: () => void,
}> = ({ note, onUpdate, onBack }) => {
  const [title, setTitle] = useState(note.title);
  const [blocks, setBlocks] = useState(note.blocks);

  const updateParent = useCallback(() => {
    onUpdate(note.id, title, blocks);
  }, [note.id, title, blocks, onUpdate]);

  useEffect(() => {
    const handler = setTimeout(() => {
      updateParent();
    }, 500);
    return () => clearTimeout(handler);
  }, [title, blocks, updateParent]);

  const updateBlock = (blockId: string, newData: any) => {
    setBlocks(prevBlocks => prevBlocks.map(b => b.id === blockId ? { ...b, data: newData } : b));
  };
  
  const addBlock = (type: NoteBlockType) => {
    let newData: any = {};
    if (type === NoteBlockType.Paragraph) newData = { html: '' };
    if (type === NoteBlockType.Header) newData = { text: '', level: 2 };
    if (type === NoteBlockType.Image) newData = { url: '', caption: '' };
    if (type === NoteBlockType.Drawing) newData = { dataUrl: '' };
    if (type === NoteBlockType.Collage) newData = { images: [] };
    
    const newBlock: NoteBlock = { id: Date.now().toString(), type, data: newData };
    setBlocks(prev => [...prev, newBlock]);
  };
  
  const deleteBlock = (blockId: string) => {
    setBlocks(prev => prev.filter(b => b.id !== blockId));
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center mb-4">
        <button onClick={onBack} className="mr-4 p-2 hover:bg-secondary rounded-full"><BackIcon /></button>
        <input 
          type="text" 
          value={title} 
          onChange={e => setTitle(e.target.value)}
          className="text-2xl font-bold bg-transparent focus:outline-none w-full border-b-2 border-transparent focus:border-accent"
        />
      </div>
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-20">
        {blocks.map(block => (
          <BlockRenderer key={block.id} block={block} onUpdate={updateBlock} onDelete={deleteBlock} />
        ))}
      </div>
      <AddBlockMenu onAddBlock={addBlock} />
    </div>
  )
};

// --- Block Renderer ---
const BlockRenderer: React.FC<{block: NoteBlock, onUpdate: (id: string, data: any) => void, onDelete: (id: string) => void}> = ({ block, onUpdate, onDelete }) => {
  const [isFocused, setIsFocused] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const collageInputRef = useRef<HTMLInputElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const base64 = await fileToBase64(e.target.files[0]);
        onUpdate(block.id, { ...block.data, url: base64 });
    }
  };

  const handleCollageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const files = Array.from(e.target.files);
        const base64Images = await Promise.all(files.map(fileToBase64));
        onUpdate(block.id, { ...block.data, images: [...block.data.images, ...base64Images] });
    }
  };

  const commonProps = {
    onFocus: () => setIsFocused(true),
    onBlur: () => setTimeout(() => setIsFocused(false), 200),
  };
  
  const renderBlock = () => {
    switch(block.type) {
      case NoteBlockType.Header:
        return <input type="text" value={block.data.text} onChange={(e) => onUpdate(block.id, {...block.data, text: e.target.value})} className="text-xl font-bold bg-transparent focus:outline-none w-full" placeholder="Heading"/>;
      case NoteBlockType.Paragraph:
        return <ParagraphEditor html={block.data.html} onChange={(html) => onUpdate(block.id, { html })} />;
      case NoteBlockType.Image:
        return (
          <div className="flex flex-col items-center">
            <input type="file" accept="image/*" ref={imageInputRef} onChange={handleImageUpload} className="hidden" />
            {block.data.url ? <img src={block.data.url} alt={block.data.caption || 'note image'} className="max-w-full rounded-lg" /> : <button onClick={() => imageInputRef.current?.click()} className="w-full p-8 border-2 border-dashed border-gray-600 rounded-lg text-text-secondary hover:bg-secondary">Click to upload an image</button>}
            <input type="text" value={block.data.caption} onChange={(e) => onUpdate(block.id, {...block.data, caption: e.target.value})} className="mt-2 text-sm bg-transparent text-center focus:outline-none w-full" placeholder="Image caption..."/>
          </div>
        );
      case NoteBlockType.Drawing:
        return (
           <div className="flex flex-col items-center">
            {isDrawing && <DrawingCanvas onSave={(dataUrl) => { onUpdate(block.id, { dataUrl }); setIsDrawing(false); }} onCancel={() => setIsDrawing(false)} initialData={block.data.dataUrl} />}
            {block.data.dataUrl ? <img src={block.data.dataUrl} alt="drawing" className="max-w-full rounded-lg bg-white" /> : null}
            <button onClick={() => setIsDrawing(true)} className="mt-2 text-sm text-accent">{block.data.dataUrl ? 'Edit Drawing' : 'Start Drawing'}</button>
          </div>
        );
      case NoteBlockType.Collage:
        return (
          <div>
            <input type="file" accept="image/*" ref={collageInputRef} onChange={handleCollageUpload} multiple className="hidden" />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {block.data.images.map((img: string, i: number) => <img key={i} src={img} className="w-full h-full object-cover rounded-md"/>)}
            </div>
            <button onClick={() => collageInputRef.current?.click()} className="mt-2 w-full p-2 border-2 border-dashed border-gray-600 rounded-lg text-text-secondary hover:bg-secondary">Add Images to Collage</button>
          </div>
        );
      default: return null;
    }
  }

  return (
    <div className="relative p-2 rounded-lg hover:bg-secondary/50" {...commonProps}>
      {renderBlock()}
      {isFocused && <button onClick={() => onDelete(block.id)} className="absolute -top-2 -right-2 p-1 bg-secondary rounded-full text-gray-400 hover:text-red-500 hover:bg-gray-700"><TrashIcon size={16} /></button>}
    </div>
  );
};

// --- Paragraph Editor with Toolbar ---
const ParagraphEditor: React.FC<{html: string, onChange: (html: string) => void}> = ({html, onChange}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showToolbar, setShowToolbar] = useState(false);
  
  const handleInput = () => {
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const execCmd = (cmd: string) => {
    document.execCommand(cmd, false);
    editorRef.current?.focus();
    handleInput();
  }

  return (
    <div className="relative">
      {showToolbar && (
        <div className="absolute -top-10 left-0 bg-primary border border-gray-600 rounded-lg p-1 flex gap-1 z-10">
          <button onClick={() => execCmd('bold')} className="p-1 hover:bg-secondary rounded"><BoldIcon /></button>
          <button onClick={() => execCmd('italic')} className="p-1 hover:bg-secondary rounded"><ItalicIcon /></button>
          <button onClick={() => execCmd('underline')} className="p-1 hover:bg-secondary rounded"><UnderlineIcon /></button>
        </div>
      )}
      <div 
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onFocus={() => setShowToolbar(true)}
        onBlur={() => setTimeout(() => setShowToolbar(false), 200)}
        dangerouslySetInnerHTML={{ __html: html }}
        className="w-full p-1 bg-transparent focus:outline-none min-h-[40px] whitespace-pre-wrap"
        data-placeholder="Start writing..."
      />
    </div>
  );
};

// --- AddBlockMenu: Floating Action Button ---
const AddBlockMenu: React.FC<{onAddBlock: (type: NoteBlockType) => void}> = ({onAddBlock}) => {
    const [isOpen, setIsOpen] = useState(false);

    const items = [
      { icon: <ParagraphIcon />, type: NoteBlockType.Paragraph, label: 'Text' },
      { icon: <HeadingIcon />, type: NoteBlockType.Header, label: 'Heading' },
      { icon: <ImageIcon />, type: NoteBlockType.Image, label: 'Image' },
      { icon: <DrawingIcon />, type: NoteBlockType.Drawing, label: 'Draw' },
      { icon: <CollageIcon />, type: NoteBlockType.Collage, label: 'Collage' },
    ];

    return (
        <div className="absolute bottom-6 right-6">
            {isOpen && (
                <div className="flex flex-col items-center gap-3 mb-3">
                    {items.map((item, index) => (
                        <button key={index} onClick={() => { onAddBlock(item.type); setIsOpen(false); }} title={item.label} className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-text-primary shadow-lg hover:bg-accent transition-all duration-300" style={{ transitionDelay: `${index * 30}ms`, transform: `translateY(-${(items.length - index) * 55}px)` }}>
                            {item.icon}
                        </button>
                    ))}
                </div>
            )}
            <button onClick={() => setIsOpen(!isOpen)} className="w-16 h-16 bg-accent rounded-full flex items-center justify-center text-white shadow-xl transform transition-transform duration-300 hover:scale-110">
                <div className={`transform transition-transform duration-300 ${isOpen ? 'rotate-45' : 'rotate-0'}`}><AddIcon size={32}/></div>
            </button>
        </div>
    );
}

// --- DrawingCanvas Modal ---
const DrawingCanvas: React.FC<{ onSave: (dataUrl: string) => void; onCancel: () => void, initialData?: string }> = ({ onSave, onCancel, initialData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (initialData) {
        const img = new Image();
        img.src = initialData;
        img.onload = () => ctx.drawImage(img, 0, 0);
    }
    
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    let lastX: number, lastY: number;

    const startDrawing = (e: MouseEvent | TouchEvent) => {
        setIsDrawing(true);
        [lastX, lastY] = getCoords(e);
    };

    const draw = (e: MouseEvent | TouchEvent) => {
        if (!isDrawing) return;
        e.preventDefault();
        const [x, y] = getCoords(e);
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.stroke();
        [lastX, lastY] = [x, y];
    };
    
    const getCoords = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (e instanceof MouseEvent) {
          return [e.clientX - rect.left, e.clientY - rect.top];
      } else {
          return [e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top];
      }
    };

    const stopDrawing = () => setIsDrawing(false);

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);
    canvas.addEventListener('touchstart', startDrawing);
    canvas.addEventListener('touchmove', draw);
    canvas.addEventListener('touchend', stopDrawing);

    return () => {
        canvas.removeEventListener('mousedown', startDrawing);
        canvas.removeEventListener('mousemove', draw);
        canvas.removeEventListener('mouseup', stopDrawing);
        canvas.removeEventListener('mouseleave', stopDrawing);
        canvas.removeEventListener('touchstart', startDrawing);
        canvas.removeEventListener('touchmove', draw);
        canvas.removeEventListener('touchend', stopDrawing);
    };
  }, [initialData]);

  const handleSave = () => {
    if (canvasRef.current) {
        onSave(canvasRef.current.toDataURL('image/png'));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
        <div className="bg-primary p-4 rounded-lg shadow-xl flex flex-col w-11/12 h-5/6 max-w-2xl">
            <h3 className="text-lg font-bold mb-2">Draw something</h3>
            <canvas ref={canvasRef} className="w-full h-full bg-white rounded-md flex-1 cursor-crosshair"></canvas>
            <div className="flex justify-end gap-2 mt-4">
                <button onClick={onCancel} className="px-4 py-2 bg-secondary rounded-lg">Cancel</button>
                <button onClick={handleSave} className="px-4 py-2 bg-accent text-white rounded-lg">Save</button>
            </div>
        </div>
    </div>
  );
};


export default Notes;
