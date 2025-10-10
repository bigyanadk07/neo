import { Plus, FileText, Trash2, Star, Archive, Edit, FolderInput, ChevronRight, Columns2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from '@/components/ui/context-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Page, PageGroup } from '@/hooks/usePages';
import { useState } from 'react';

interface PageListProps {
  pages: Page[];
  groups: PageGroup[];
  currentPageId: string | null;
  onPageSelect: (id: string) => void;
  onOpenInSplitView?: (id: string) => void;
  onPageCreate: () => void;
  onPageDelete: (id: string) => void;
  onPageUpdate: (id: string, updates: Partial<Page>) => void;
}

export const PageList = ({
  pages,
  groups,
  currentPageId,
  onPageSelect,
  onOpenInSplitView,
  onPageCreate,
  onPageDelete,
  onPageUpdate,
}: PageListProps) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<string | null>(null);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [pageToRename, setPageToRename] = useState<Page | null>(null);
  const [newTitle, setNewTitle] = useState('');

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

  const handleRenameClick = (page: Page) => {
    setPageToRename(page);
    setNewTitle(page.title);
    setRenameDialogOpen(true);
  };

  const handleRenameConfirm = () => {
    if (pageToRename) {
      onPageUpdate(pageToRename.id, { title: newTitle });
      setPageToRename(null);
    }
    setRenameDialogOpen(false);
  };

  const handleToggleFavorite = (pageId: string, currentFavorite?: boolean) => {
    onPageUpdate(pageId, { favorite: !currentFavorite });
  };

  const handleArchive = (pageId: string) => {
    onPageUpdate(pageId, { archived: true });
  };

  // Sort pages: favorites first, then by updated date
  const sortedPages = [...pages]
    .filter(page => !page.archived)
    .sort((a, b) => {
      if (a.favorite && !b.favorite) return -1;
      if (!a.favorite && b.favorite) return 1;
      return b.updatedAt.getTime() - a.updatedAt.getTime();
    });

  const favoritePages = sortedPages.filter(p => p.favorite);
  const normalPages = sortedPages.filter(p => !p.favorite);

  return (
    <div className="p-4 space-y-2">
      <Button
        onClick={onPageCreate}
        className="w-full justify-start gap-2"
        variant="ghost"
      >
        <Plus className="h-4 w-4" />
        New Page
      </Button>

      <div className="space-y-1">
        {favoritePages.length > 0 && (
          <div className="mb-3">
            <p className="text-xs font-semibold text-muted-foreground px-3 py-1">
              Favorites
            </p>
            {favoritePages.map((page) => (
              <ContextMenu key={page.id}>
                <ContextMenuTrigger>
                  <div
                    className={`group relative flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer transition-colors ${
                      currentPageId === page.id
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    onClick={() => onPageSelect(page.id)}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(page.id, page.favorite);
                      }}
                      className="flex-shrink-0"
                    >
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    </button>
                    <FileText className="h-4 w-4 flex-shrink-0" />
                    <span className="flex-1 truncate text-sm">{page.title}</span>
                  </div>
                </ContextMenuTrigger>
                <ContextMenuContent>
                  {onOpenInSplitView && (
                    <ContextMenuItem onClick={() => onOpenInSplitView(page.id)}>
                      <Columns2 className="h-4 w-4 mr-2" />
                      Open in Split View
                    </ContextMenuItem>
                  )}
                  <ContextMenuItem onClick={() => handleRenameClick(page)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Rename
                  </ContextMenuItem>
                  <ContextMenuSub>
                    <ContextMenuSubTrigger>
                      <FolderInput className="h-4 w-4 mr-2" />
                      Add to Group
                      <ChevronRight className="h-4 w-4 ml-auto" />
                    </ContextMenuSubTrigger>
                    <ContextMenuSubContent>
                      {groups.map(group => (
                        <ContextMenuItem
                          key={group.id}
                          onClick={() => onPageUpdate(page.id, { groupId: group.id })}
                        >
                          {group.name}
                        </ContextMenuItem>
                      ))}
                      {groups.length === 0 && (
                        <ContextMenuItem disabled>
                          No groups available
                        </ContextMenuItem>
                      )}
                    </ContextMenuSubContent>
                  </ContextMenuSub>
                  <ContextMenuItem onClick={() => handleDeleteClick(page.id)}>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </ContextMenuItem>
                  <ContextMenuItem onClick={() => handleArchive(page.id)}>
                    <Archive className="h-4 w-4 mr-2" />
                    Archive
                  </ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            ))}
          </div>
        )}

        {normalPages.length > 0 && favoritePages.length > 0 && (
          <p className="text-xs font-semibold text-muted-foreground px-3 py-1">
            Pages
          </p>
        )}
        
        {normalPages.map((page) => (
          <ContextMenu key={page.id}>
            <ContextMenuTrigger>
              <div
                className={`group relative flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer transition-colors ${
                  currentPageId === page.id
                    ? 'bg-accent text-accent-foreground'
                    : 'hover:bg-accent/50'
                }`}
                onClick={() => onPageSelect(page.id)}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleFavorite(page.id, page.favorite);
                  }}
                  className="flex-shrink-0"
                >
                  <Star
                    className={`h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100`}
                  />
                </button>
                <FileText className="h-4 w-4 flex-shrink-0" />
                <span className="flex-1 truncate text-sm">{page.title}</span>
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
              {onOpenInSplitView && (
                <ContextMenuItem onClick={() => onOpenInSplitView(page.id)}>
                  <Columns2 className="h-4 w-4 mr-2" />
                  Open in Split View
                </ContextMenuItem>
              )}
              <ContextMenuItem onClick={() => handleRenameClick(page)}>
                <Edit className="h-4 w-4 mr-2" />
                Rename
              </ContextMenuItem>
              <ContextMenuSub>
                <ContextMenuSubTrigger>
                  <FolderInput className="h-4 w-4 mr-2" />
                  Add to Group
                  <ChevronRight className="h-4 w-4 ml-auto" />
                </ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  {groups.map(group => (
                    <ContextMenuItem
                      key={group.id}
                      onClick={() => onPageUpdate(page.id, { groupId: group.id })}
                    >
                      {group.name}
                    </ContextMenuItem>
                  ))}
                  {groups.length === 0 && (
                    <ContextMenuItem disabled>
                      No groups available
                    </ContextMenuItem>
                  )}
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuItem onClick={() => handleDeleteClick(page.id)}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </ContextMenuItem>
              <ContextMenuItem onClick={() => handleArchive(page.id)}>
                <Archive className="h-4 w-4 mr-2" />
                Archive
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        ))}
      </div>

      {/* Rename Dialog */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Page</DialogTitle>
          </DialogHeader>
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Page title"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleRenameConfirm();
              }
            }}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRenameDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRenameConfirm}>Rename</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Page?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
