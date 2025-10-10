import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Page } from '@/hooks/usePages';
import { TableOfContents } from './TableOfContents';
import EditorJS, { OutputData } from '@editorjs/editorjs';
import Header from '@editorjs/header';
import List from '@editorjs/list';
import Paragraph from '@editorjs/paragraph';
import Checklist from '@editorjs/checklist';
import Quote from '@editorjs/quote';
import CodeTool from '@editorjs/code';
import Table from '@editorjs/table';
import ImageTool from '@editorjs/image';
import ProgressTool from './editorjs-tools/ProgressTool';
import HighlightTool from './editorjs-tools/HighlightTool';
import HighlightBlockTool from './editorjs-tools/HighlightBlockTool';
import { Plus, MoreVertical, FileDown, Palette, Type, FileText, X } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { ThemeToggle } from './ThemeToggle';
import { toast } from 'sonner';

interface EditorProps {
  page: Page;
  onUpdate: (updates: Partial<Page>) => void;
  onPageCreate: () => void;
  onClose?: () => void;
  showCloseButton?: boolean;
}

export const Editor = ({ page, onUpdate, onPageCreate, onClose, showCloseButton }: EditorProps) => {
  const [title, setTitle] = useState(page.title);
  const editorRef = useRef<EditorJS | null>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const [showWordCount, setShowWordCount] = useState(false);
  const [wordCount, setWordCount] = useState(0);

  useEffect(() => {
    setTitle(page.title);
  }, [page.id, page.title]);

  useEffect(() => {
    if (!holderRef.current) return;

    const initEditor = async () => {
      // Destroy existing editor
      if (editorRef.current) {
        await editorRef.current.destroy();
        editorRef.current = null;
      }

      // Parse content
      let initialData: OutputData;
      try {
        initialData = page.content ? JSON.parse(page.content) : { blocks: [] };
      } catch {
        // If content is plain text, convert it
        initialData = {
          blocks: page.content
            ? [{ type: 'paragraph', data: { text: page.content } }]
            : [],
        };
      }

      const editor = new EditorJS({
        holder: holderRef.current!,
        data: initialData,
        placeholder: 'Start writing...',
        tools: {
          header: {
            class: Header,
            config: {
              placeholder: 'Enter a header',
              levels: [1, 2, 3, 4, 5],
              defaultLevel: 2,
            },
          },
          list: {
            class: List,
            inlineToolbar: true,
          },
          checklist: {
            class: Checklist,
            inlineToolbar: true,
          },
          quote: {
            class: Quote,
            inlineToolbar: true,
          },
          code: CodeTool,
          table: Table,
          progress: ProgressTool,
          highlightBlock: HighlightBlockTool,
          highlight: HighlightTool,
          image: {
            class: ImageTool,
            config: {
              uploader: {
                uploadByFile: async (file: File) => {
                  return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                      resolve({
                        success: 1,
                        file: {
                          url: e.target?.result as string,
                        },
                      });
                    };
                    reader.readAsDataURL(file);
                  });
                },
                uploadByUrl: async (url: string) => {
                  return {
                    success: 1,
                    file: {
                      url,
                    },
                  };
                },
              },
            },
          },
          paragraph: {
            class: Paragraph,
            inlineToolbar: true,
          },
        },
        onChange: async () => {
          const data = await editor.save();
          onUpdate({ content: JSON.stringify(data) });
          
          // Calculate word count
          const text = data.blocks
            .map((block: any) => block.data.text || '')
            .join(' ');
          const words = text.trim().split(/\s+/).filter(Boolean);
          setWordCount(words.length);
        },
        minHeight: 0,
      });

      await editor.isReady;
      editorRef.current = editor;
    };

    initEditor();

    return () => {
      if (editorRef.current) {
        editorRef.current.destroy();
        editorRef.current = null;
      }
    };
  }, [page.id]);

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    onUpdate({ title: newTitle });
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      holderRef.current?.focus();
    }
  };

  const handleExportJSON = async () => {
    if (editorRef.current) {
      const data = await editorRef.current.save();
      const content = JSON.stringify(data, null, 2);
      const blob = new Blob([content], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${page.title}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Page exported as JSON');
    }
  };

  const handleExportPDF = async () => {
    if (holderRef.current) {
      try {
        const canvas = await html2canvas(holderRef.current, {
          scale: 2,
          backgroundColor: null,
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'px',
          format: [canvas.width, canvas.height],
        });
        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(`${page.title}.pdf`);
        toast.success('Page exported as PDF');
      } catch (error) {
        toast.error('Failed to export PDF');
      }
    }
  };

  const handleChangeBackground = () => {
    toast.info('Background customization coming soon');
  };

  return (
    <div key={page.id} className="h-full flex flex-col bg-editor-background animate-fade-in relative">
      <TableOfContents editorHolderId="editorjs" />
      
      {/* Header with tab and controls */}
      <div className="border-b border-subtle-border px-6 py-3 flex items-center justify-between bg-background">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-accent rounded-md">
            <FileText className="h-4 w-4" />
            <span className="text-sm font-medium max-w-[200px] truncate">{page.title}</span>
            {showCloseButton && onClose && (
              <Button
                onClick={onClose}
                size="sm"
                variant="ghost"
                className="h-5 w-5 p-0 hover:bg-destructive/20"
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
          <Button
            onClick={onPageCreate}
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={handleExportJSON}>
                <FileDown className="h-4 w-4 mr-2" />
                Export as JSON
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportPDF}>
                <FileDown className="h-4 w-4 mr-2" />
                Export as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleChangeBackground}>
                <Palette className="h-4 w-4 mr-2" />
                Change Page Background
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setShowWordCount(!showWordCount)}>
                <Type className="h-4 w-4 mr-2" />
                {showWordCount ? 'Hide' : 'Show'} Word Count
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="max-w-4xl w-full mx-auto px-8 py-12 flex-1 flex flex-col overflow-y-auto">
        <Input
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          onKeyDown={handleTitleKeyDown}
          placeholder="Untitled"
          className="text-8xl font-bold border-0 px-0 focus-visible:ring-0 focus-visible:ring-offset-0 mb-8 bg-transparent placeholder:text-muted-foreground/40"
        />
        
        <div 
          ref={holderRef} 
          id="editorjs" 
          className="prose prose-lg dark:prose-invert max-w-none"
        />
      </div>

      <div className="border-t border-subtle-border px-8 py-3 text-xs text-muted-foreground flex items-center justify-between">
        <span>Last edited {page.updatedAt.toLocaleString()}</span>
        {showWordCount && <span>{wordCount} words</span>}
      </div>
    </div>
  );
};
