import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { Editor } from '@/components/Editor';
import { usePages } from '@/hooks/usePages';

const Index = () => {
  const {
    pages,
    currentPage,
    currentPageId,
    setCurrentPageId,
    createPage,
    updatePage,
    deletePage,
  } = usePages();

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
          currentPageId={currentPageId}
          onPageSelect={setCurrentPageId}
          onPageCreate={handlePageCreate}
          onPageDelete={deletePage}
        />
        
        <main className="flex-1 overflow-hidden">
          {currentPage ? (
            <Editor page={currentPage} onUpdate={handlePageUpdate} />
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
