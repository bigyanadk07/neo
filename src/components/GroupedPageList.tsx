import { Plus, FileText, Trash2, Star, Archive, Edit, FolderPlus, Folder, X, FolderInput, ChevronRight, Columns2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Page, PageGroup } from '@/hooks/usePages';
import { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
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

interface GroupedPageListProps {
  pages: Page[];
  groups: PageGroup[];
  currentPageId: string | null;
  onPageSelect: (id: string) => void;
  onOpenInSplitView?: (id: string) => void;
  onPageCreate: () => void;
  onPageDelete: (id: string) => void;
  onPageUpdate: (id: string, updates: Partial<Page>) => void;
  onGroupCreate: (name: string) => void;
  onGroupUpdate: (id: string, name: string) => void;
  onGroupDelete: (id: string) => void;
}

export const GroupedPageList = ({
  pages,
  groups,
  currentPageId,
  onPageSelect,
  onOpenInSplitView,
  onPageCreate,
  onPageDelete,
  onPageUpdate,
  onGroupCreate,
  onGroupUpdate,
  onGroupDelete,
}: GroupedPageListProps) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<string | null>(null);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [pageToRename, setPageToRename] = useState<Page | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newGroupDialogOpen, setNewGroupDialogOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [groupToRename, setGroupToRename] = useState<PageGroup | null>(null);
  const [groupRenameDialogOpen, setGroupRenameDialogOpen] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<string | null>(null);
  const [groupDeleteDialogOpen, setGroupDeleteDialogOpen] = useState(false);

  const activePages = pages.filter(p => !p.archived);
  const starredPages = activePages.filter(p => p.favorite);
  const generalPages = activePages.filter(p => !p.favorite && !p.groupId);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;
    
    if (source.droppableId === destination.droppableId) return;

    const pageId = draggableId.replace('page-', '');
    
    if (destination.droppableId === 'starred') {
      onPageUpdate(pageId, { favorite: true, groupId: undefined });
    } else if (destination.droppableId === 'general') {
      onPageUpdate(pageId, { favorite: false, groupId: undefined });
    } else {
      const groupId = destination.droppableId.replace('group-', '');
      onPageUpdate(pageId, { favorite: false, groupId });
    }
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

  const handleCreateGroup = () => {
    if (newGroupName.trim()) {
      onGroupCreate(newGroupName);
      setNewGroupName('');
      setNewGroupDialogOpen(false);
    }
  };

  const handleGroupRenameClick = (group: PageGroup) => {
    setGroupToRename(group);
    setNewGroupName(group.name);
    setGroupRenameDialogOpen(true);
  };

  const handleGroupRenameConfirm = () => {
    if (groupToRename && newGroupName.trim()) {
      onGroupUpdate(groupToRename.id, newGroupName);
      setGroupToRename(null);
      setNewGroupName('');
    }
    setGroupRenameDialogOpen(false);
  };

  const handleGroupDeleteClick = (groupId: string) => {
    setGroupToDelete(groupId);
    setGroupDeleteDialogOpen(true);
  };

  const handleGroupDeleteConfirm = () => {
    if (groupToDelete) {
      onGroupDelete(groupToDelete);
      setGroupToDelete(null);
    }
    setGroupDeleteDialogOpen(false);
  };

  const renderPage = (page: Page, index: number) => (
    <Draggable key={page.id} draggableId={`page-${page.id}`} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
        >
          <ContextMenu>
            <ContextMenuTrigger>
              <div
                className={`group relative flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer transition-colors ${
                  currentPageId === page.id
                    ? 'bg-accent text-accent-foreground'
                    : snapshot.isDragging
                    ? 'bg-accent/70'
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
                    className={`h-4 w-4 ${
                      page.favorite
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted-foreground opacity-0 group-hover:opacity-100'
                    }`}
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
        </div>
      )}
    </Draggable>
  );

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="p-4 space-y-2">
        <Button
          onClick={onPageCreate}
          className="w-full justify-start gap-2"
          variant="ghost"
        >
          <Plus className="h-4 w-4" />
          New Page
        </Button>

        <Button
          onClick={() => setNewGroupDialogOpen(true)}
          className="w-full justify-start gap-2"
          variant="ghost"
        >
          <FolderPlus className="h-4 w-4" />
          New Group
        </Button>

        <div className="space-y-4 mt-4">
          {/* Starred Section */}
          {starredPages.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground px-3 py-1 mb-1">
                Starred
              </p>
              <Droppable droppableId="starred">
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps}>
                    {starredPages.map((page, index) => renderPage(page, index))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          )}

          {/* General Section */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground px-3 py-1 mb-1">
              General
            </p>
            <Droppable droppableId="general">
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps}>
                  {generalPages.map((page, index) => renderPage(page, index))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>

          {/* Custom Groups */}
          {groups.map((group) => {
            const groupPages = activePages.filter(p => p.groupId === group.id);
            return (
              <div key={group.id}>
                <ContextMenu>
                  <ContextMenuTrigger>
                    <div className="flex items-center gap-2 px-3 py-1 mb-1 group">
                      <Folder className="h-3 w-3 text-muted-foreground" />
                      <p className="text-xs font-semibold text-muted-foreground flex-1">
                        {group.name}
                      </p>
                      <button
                        onClick={() => handleGroupDeleteClick(group.id)}
                        className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-accent rounded transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    <ContextMenuItem onClick={() => handleGroupRenameClick(group)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Rename Group
                    </ContextMenuItem>
                    <ContextMenuItem onClick={() => handleGroupDeleteClick(group.id)}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Group
                    </ContextMenuItem>
                  </ContextMenuContent>
                </ContextMenu>
                <Droppable droppableId={`group-${group.id}`}>
                  {(provided) => (
                    <div ref={provided.innerRef} {...provided.droppableProps}>
                      {groupPages.map((page, index) => renderPage(page, index))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>

        {/* Dialogs */}
        <Dialog open={newGroupDialogOpen} onOpenChange={setNewGroupDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Group</DialogTitle>
            </DialogHeader>
            <Input
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group name"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateGroup();
              }}
              autoFocus
            />
            <DialogFooter>
              <Button variant="ghost" onClick={() => setNewGroupDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateGroup}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={groupRenameDialogOpen} onOpenChange={setGroupRenameDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rename Group</DialogTitle>
            </DialogHeader>
            <Input
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group name"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleGroupRenameConfirm();
              }}
              autoFocus
            />
            <DialogFooter>
              <Button variant="ghost" onClick={() => setGroupRenameDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleGroupRenameConfirm}>Rename</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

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
                if (e.key === 'Enter') handleRenameConfirm();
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

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Page?</AlertDialogTitle>
              <AlertDialogDescription>
                This will move the page to archive. You can restore it later.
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

        <AlertDialog open={groupDeleteDialogOpen} onOpenChange={setGroupDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Group?</AlertDialogTitle>
              <AlertDialogDescription>
                Pages in this group will be moved to General. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleGroupDeleteConfirm}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DragDropContext>
  );
};
