import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Editor } from '@/components/Editor';
import { usePages } from '@/hooks/usePages';
import { useState, useEffect } from 'react';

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

  useEffect(() => {
    localStorage.setItem(WORKSPACE_NAME_KEY, workspaceName);
  }, [workspaceName]);

  const handlePageCreate = () => {
    createPage('Untitled');
  };

  const handlePageUpdate = (updates: Partial<typeof currentPage>) => {
    if (currentPageId) {
      updatePage(currentPageId, updates);
    }
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar
          pages={pages}
          groups={groups}
          currentPageId={currentPageId}
          onPageSelect={setCurrentPageId}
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
          {currentPage ? (
            <Editor
              page={currentPage}
              onUpdate={handlePageUpdate}
              onPageCreate={handlePageCreate}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <p className="text-lg mb-2">No pages yet</p>
                <p className="text-sm">Create your first page to get started</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </SidebarProvider>
  );
};

export default Index;
