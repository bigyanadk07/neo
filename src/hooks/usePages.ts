import { useState, useEffect } from 'react';

export interface Page {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  favorite?: boolean;
  archived?: boolean;
}

const STORAGE_KEY = 'notion-pages';

const getInitialPages = (): Page[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const pages = JSON.parse(stored);
    return pages.map((p: any) => ({
      ...p,
      createdAt: new Date(p.createdAt),
      updatedAt: new Date(p.updatedAt),
    }));
  }
  
  // Create a default welcome page
  const welcomePage: Page = {
    id: '1',
    title: 'Welcome to Your Workspace',
    content: `# Welcome to Your Workspace

Start writing by clicking here or create a new page from the sidebar.

## Getting Started

- Create new pages using the + button in the sidebar
- Click any page to edit it
- Use markdown-style shortcuts for formatting
- All changes are saved automatically

## Keyboard Shortcuts

- **Bold text**: Cmd/Ctrl + B
- **Italic text**: Cmd/Ctrl + I
- **Create heading**: Start a line with #

Happy writing! ✨`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  return [welcomePage];
};

export const usePages = () => {
  const [pages, setPages] = useState<Page[]>(getInitialPages);
  const [currentPageId, setCurrentPageId] = useState<string | null>(() => {
    const pages = getInitialPages();
    return pages.length > 0 ? pages[0].id : null;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
  }, [pages]);

  const createPage = (title: string = 'Untitled') => {
    const newPage: Page = {
      id: Date.now().toString(),
      title,
      content: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setPages([...pages, newPage]);
    setCurrentPageId(newPage.id);
    return newPage;
  };

  const updatePage = (id: string, updates: Partial<Page>) => {
    setPages(pages.map(page => 
      page.id === id 
        ? { ...page, ...updates, updatedAt: new Date() }
        : page
    ));
  };

  const deletePage = (id: string) => {
    const newPages = pages.filter(page => page.id !== id);
    setPages(newPages);
    
    if (currentPageId === id) {
      setCurrentPageId(newPages.length > 0 ? newPages[0].id : null);
    }
  };

  const currentPage = pages.find(page => page.id === currentPageId) || null;

  return {
    pages,
    currentPage,
    currentPageId,
    setCurrentPageId,
    createPage,
    updatePage,
    deletePage,
  };
};
