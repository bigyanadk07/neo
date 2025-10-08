import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Page } from '@/hooks/usePages';
import EditorJS, { OutputData } from '@editorjs/editorjs';
import Header from '@editorjs/header';
import List from '@editorjs/list';
import Paragraph from '@editorjs/paragraph';
import Checklist from '@editorjs/checklist';
import Quote from '@editorjs/quote';
import CodeTool from '@editorjs/code';

interface EditorProps {
  page: Page;
  onUpdate: (updates: Partial<Page>) => void;
}

export const Editor = ({ page, onUpdate }: EditorProps) => {
  const [title, setTitle] = useState(page.title);
  const editorRef = useRef<EditorJS | null>(null);
  const holderRef = useRef<HTMLDivElement>(null);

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
              levels: [1, 2, 3],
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
          paragraph: {
            class: Paragraph,
            inlineToolbar: true,
          },
        },
        onChange: async () => {
          const data = await editor.save();
          onUpdate({ content: JSON.stringify(data) });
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

  return (
    <div className="h-full flex flex-col bg-editor-background">
      <div className="max-w-4xl w-full mx-auto px-8 py-12 flex-1 flex flex-col overflow-y-auto">
        <Input
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          onKeyDown={handleTitleKeyDown}
          placeholder="Untitled"
          className="text-4xl font-bold border-0 px-0 focus-visible:ring-0 focus-visible:ring-offset-0 mb-8 bg-transparent placeholder:text-muted-foreground/40"
        />
        
        <div 
          ref={holderRef} 
          id="editorjs" 
          className="prose prose-lg dark:prose-invert max-w-none"
        />
      </div>

      <div className="border-t border-subtle-border px-8 py-3 text-xs text-muted-foreground">
        Last edited {page.updatedAt.toLocaleString()}
      </div>
    </div>
  );
};
