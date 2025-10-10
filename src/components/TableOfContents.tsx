import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface Heading {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  editorHolderId: string;
}

export const TableOfContents = ({ editorHolderId }: TableOfContentsProps) => {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const updateHeadings = () => {
      const holder = document.getElementById(editorHolderId);
      if (!holder) return;

      const headingElements = holder.querySelectorAll('h1, h2, h3, h4, h5');
      const newHeadings: Heading[] = [];

      headingElements.forEach((el, index) => {
        const level = parseInt(el.tagName.charAt(1));
        const text = el.textContent || '';
        const id = `heading-${index}`;
        el.id = id;
        newHeadings.push({ id, text, level });
      });

      setHeadings(newHeadings);
    };

    // Update headings on content change
    const observer = new MutationObserver(updateHeadings);
    const holder = document.getElementById(editorHolderId);
    
    if (holder) {
      observer.observe(holder, {
        childList: true,
        subtree: true,
        characterData: true,
      });
      updateHeadings();
    }

    return () => observer.disconnect();
  }, [editorHolderId]);

  useEffect(() => {
    const handleScroll = () => {
      const headingElements = headings.map(h => document.getElementById(h.id)).filter(Boolean);
      
      for (let i = headingElements.length - 1; i >= 0; i--) {
        const el = headingElements[i];
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 150) {
            setActiveId(headings[i].id);
            return;
          }
        }
      }
      
      if (headings.length > 0) {
        setActiveId(headings[0].id);
      }
    };

    const scrollContainer = document.querySelector('.overflow-y-auto');
    scrollContainer?.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => scrollContainer?.removeEventListener('scroll', handleScroll);
  }, [headings]);

  const scrollToHeading = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (headings.length === 0) return null;

  return (
    <div className="fixed top-32 right-8 w-64 max-h-[calc(100vh-200px)] overflow-y-auto bg-background/95 backdrop-blur-sm border border-subtle-border rounded-lg p-4 shadow-lg">
      <h3 className="text-sm font-semibold mb-3 text-muted-foreground">On this page</h3>
      <nav className="space-y-1">
        {headings.map((heading) => (
          <button
            key={heading.id}
            onClick={() => scrollToHeading(heading.id)}
            className={cn(
              "block w-full text-left text-sm py-1 px-2 rounded transition-colors hover:bg-accent",
              activeId === heading.id ? "text-primary font-medium bg-accent" : "text-muted-foreground",
              heading.level === 1 && "font-semibold",
              heading.level === 2 && "pl-2",
              heading.level === 3 && "pl-4",
              heading.level === 4 && "pl-6",
              heading.level === 5 && "pl-8"
            )}
          >
            {heading.text}
          </button>
        ))}
      </nav>
    </div>
  );
};
