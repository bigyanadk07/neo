import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Page } from '@/hooks/usePages';

interface EditorProps {
  page: Page;
  onUpdate: (updates: Partial<Page>) => void;
}

export const Editor = ({ page, onUpdate }: EditorProps) => {
  const [title, setTitle] = useState(page.title);
  const [content, setContent] = useState(page.content);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setTitle(page.title);
    setContent(page.content);
  }, [page.id, page.title, page.content]);

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    onUpdate({ title: newTitle });
  };

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    onUpdate({ content: newContent });
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      contentRef.current?.focus();
    }
  };

  return (
    <div className="h-full flex flex-col bg-editor-background">
      <div className="max-w-4xl w-full mx-auto px-8 py-12 flex-1 flex flex-col">
        <Input
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          onKeyDown={handleTitleKeyDown}
          placeholder="Untitled"
          className="text-4xl font-bold border-0 px-0 focus-visible:ring-0 focus-visible:ring-offset-0 mb-4 bg-transparent placeholder:text-muted-foreground/40"
        />
        
        <Textarea
          ref={contentRef}
          value={content}
          onChange={(e) => handleContentChange(e.target.value)}
          placeholder="Start writing..."
          className="flex-1 border-0 px-0 resize-none focus-visible:ring-0 focus-visible:ring-offset-0 text-base leading-relaxed bg-transparent placeholder:text-muted-foreground/40"
        />
      </div>

      <div className="border-t border-subtle-border px-8 py-3 text-xs text-muted-foreground">
        Last edited {page.updatedAt.toLocaleString()}
      </div>
    </div>
  );
};
