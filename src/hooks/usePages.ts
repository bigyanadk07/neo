import { useState, useEffect } from 'react';

export interface Page {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  favorite?: boolean;
  archived?: boolean;
  groupId?: string;
}

export interface PageGroup {
  id: string;
  name: string;
  createdAt: Date;
}

const STORAGE_KEY = 'notion-pages';
const GROUPS_STORAGE_KEY = 'notion-groups';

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

const getInitialGroups = (): PageGroup[] => {
  const stored = localStorage.getItem(GROUPS_STORAGE_KEY);
  if (stored) {
    const groups = JSON.parse(stored);
    return groups.map((g: any) => ({
      ...g,
      createdAt: new Date(g.createdAt),
    }));
  }
  return [];
};

export const usePages = () => {
  const [pages, setPages] = useState<Page[]>(getInitialPages);
  const [groups, setGroups] = useState<PageGroup[]>(getInitialGroups);
  const [currentPageId, setCurrentPageId] = useState<string | null>(() => {
    const pages = getInitialPages();
    return pages.length > 0 ? pages[0].id : null;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
  }, [pages]);

  useEffect(() => {
    localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(groups));
  }, [groups]);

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

  const createGroup = (name: string) => {
    const newGroup: PageGroup = {
      id: Date.now().toString(),
      name,
      createdAt: new Date(),
    };
    setGroups([...groups, newGroup]);
    return newGroup;
  };

  const updateGroup = (id: string, name: string) => {
    setGroups(groups.map(group => 
      group.id === id ? { ...group, name } : group
    ));
  };

  const deleteGroup = (id: string) => {
    // Move pages from deleted group to ungrouped
    setPages(pages.map(page => 
      page.groupId === id ? { ...page, groupId: undefined } : page
    ));
    setGroups(groups.filter(group => group.id !== id));
  };

  const currentPage = pages.find(page => page.id === currentPageId) || null;

  return {
    pages,
    groups,
    currentPage,
    currentPageId,
    setCurrentPageId,
    createPage,
    updatePage,
    deletePage,
    createGroup,
    updateGroup,
    deleteGroup,
  };
};
