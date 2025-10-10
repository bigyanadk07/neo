import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Editor } from '@/components/Editor';
import { SplashScreen } from '@/components/SplashScreen';
import { usePages } from '@/hooks/usePages';
import { useState, useEffect } from 'react';
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable';

const WORKSPACE_NAME_KEY = 'workspace-name';

const Index = () => {
  const {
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
  } = usePages();

  const [workspaceName, setWorkspaceName] = useState(() => {
    return localStorage.getItem(WORKSPACE_NAME_KEY) || 'My Workspace';
  });

  const [openPageIds, setOpenPageIds] = useState<string[]>([]);
  const [showSplash, setShowSplash] = useState(() => {
    return !localStorage.getItem('splash-shown');
  });

  useEffect(() => {
    localStorage.setItem(WORKSPACE_NAME_KEY, workspaceName);
  }, [workspaceName]);

  const handleSplashComplete = () => {
    localStorage.setItem('splash-shown', 'true');
    setShowSplash(false);
  };

  const handlePageSelect = (pageId: string) => {
    setCurrentPageId(pageId);
    // Single view - replace current page
    setOpenPageIds([pageId]);
  };

  const handleOpenInSplitView = (pageId: string) => {
    if (openPageIds.length === 0) {
      setOpenPageIds([pageId]);
      setCurrentPageId(pageId);
    } else if (openPageIds.length === 1) {
      // Open in split view (max 2)
      if (!openPageIds.includes(pageId)) {
        setOpenPageIds([...openPageIds, pageId]);
      }
      setCurrentPageId(pageId);
    } else {
      // Already 2 open, replace the second one
      setOpenPageIds([openPageIds[0], pageId]);
      setCurrentPageId(pageId);
    }
  };

  const handleCloseTab = (pageId: string) => {
    const newOpenPages = openPageIds.filter(id => id !== pageId);
    setOpenPageIds(newOpenPages);
    
    if (currentPageId === pageId && newOpenPages.length > 0) {
      setCurrentPageId(newOpenPages[newOpenPages.length - 1]);
    } else if (newOpenPages.length === 0) {
      setCurrentPageId(null);
    }
  };

  const handlePageCreate = () => {
    createPage('Untitled');
  };

  const handlePageUpdate = (updates: Partial<typeof currentPage>) => {
    if (currentPageId) {
      updatePage(currentPageId, updates);
    }
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex flex-col w-full bg-background">
        {/* App Title Bar */}
        <div className="border-b border-subtle-border bg-background px-6 py-4 flex items-center justify-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            NeoNotes
          </h1>
        </div>
        
        <div className="flex flex-1 overflow-hidden">
          <AppSidebar
          pages={pages}
          groups={groups}
          currentPageId={currentPageId}
          onPageSelect={handlePageSelect}
          onOpenInSplitView={handleOpenInSplitView}
          onPageCreate={handlePageCreate}
          onPageDelete={deletePage}
          onPageUpdate={updatePage}
          onGroupCreate={createGroup}
          onGroupUpdate={updateGroup}
          onGroupDelete={deleteGroup}
          workspaceName={workspaceName}
          onWorkspaceNameChange={setWorkspaceName}
        />

          <main className="flex-1 overflow-hidden">
          {openPageIds.length > 0 ? (
            <ResizablePanelGroup direction="horizontal">
              {openPageIds.map((pageId, index) => {
                const page = pages.find(p => p.id === pageId);
                if (!page) return null;
                
                return (
                  <>
                    <ResizablePanel key={pageId} defaultSize={100 / openPageIds.length} minSize={30}>
                      <Editor
                        page={page}
                        onUpdate={(updates) => updatePage(pageId, updates)}
                        onPageCreate={handlePageCreate}
                        onClose={() => handleCloseTab(pageId)}
                        showCloseButton={openPageIds.length > 1}
                      />
                    </ResizablePanel>
                    {index < openPageIds.length - 1 && (
                      <ResizableHandle withHandle />
                    )}
                  </>
                );
              })}
            </ResizablePanelGroup>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <p className="text-lg mb-2">No pages open</p>
                <p className="text-sm">Select a page from the sidebar to get started</p>
              </div>
            </div>
          )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Index;
