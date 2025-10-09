import { Archive, Trash2, ArchiveRestore } from 'lucide-react';
import { Page } from '@/hooks/usePages';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useState } from 'react';

interface ArchiveViewProps {
  pages: Page[];
  onPageUpdate: (id: string, updates: Partial<Page>) => void;
  onPageDelete: (id: string) => void;
}

export const ArchiveView = ({ pages, onPageUpdate, onPageDelete }: ArchiveViewProps) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<string | null>(null);

  const archivedPages = pages.filter(p => p.archived);

  const handleUnarchive = (pageId: string) => {
    onPageUpdate(pageId, { archived: false });
  };

  const handleDeleteClick = (pageId: string) => {
    setPageToDelete(pageId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (pageToDelete) {
      onPageDelete(pageToDelete);
      setPageToDelete(null);
    }
    setDeleteDialogOpen(false);
  };

  return (
    <div className="p-4 space-y-2">
      <div className="flex items-center gap-2 mb-4">
        <Archive className="h-5 w-5 text-muted-foreground" />
        <h2 className="text-lg font-semibold">Archive</h2>
      </div>

      {archivedPages.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4">No archived pages</p>
      ) : (
        <div className="space-y-1">
          {archivedPages.map((page) => (
            <ContextMenu key={page.id}>
              <ContextMenuTrigger>
                <div className="group flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent/50 cursor-pointer">
                  <Archive className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate text-sm">{page.title}</span>
                </div>
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem onClick={() => handleUnarchive(page.id)}>
                  <ArchiveRestore className="h-4 w-4 mr-2" />
                  Unarchive
                </ContextMenuItem>
                <ContextMenuItem 
                  onClick={() => handleDeleteClick(page.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Permanently
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          ))}
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Page Permanently?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
