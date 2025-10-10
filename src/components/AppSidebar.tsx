import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarTrigger,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { GroupedPageList } from './GroupedPageList';
import { ArchiveView } from './ArchiveView';
import { Page, PageGroup } from '@/hooks/usePages';
import { BookOpen, Edit2, Check, Archive } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface AppSidebarProps {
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
  workspaceName: string;
  onWorkspaceNameChange: (name: string) => void;
}

export const AppSidebar = ({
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
  workspaceName,
  onWorkspaceNameChange,
}: AppSidebarProps) => {
  const { open } = useSidebar();
  const [isEditingWorkspace, setIsEditingWorkspace] = useState(false);
  const [tempWorkspaceName, setTempWorkspaceName] = useState(workspaceName);
  const [showArchive, setShowArchive] = useState(false);

  const handleWorkspaceNameSave = () => {
    onWorkspaceNameChange(tempWorkspaceName);
    setIsEditingWorkspace(false);
  };

  return (
    <Sidebar className={open ? 'w-64' : 'w-16'} collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary flex-shrink-0" />
          {open && (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              {isEditingWorkspace ? (
                <div className="flex items-center gap-1 flex-1">
                  <Input
                    value={tempWorkspaceName}
                    onChange={(e) => setTempWorkspaceName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleWorkspaceNameSave();
                      if (e.key === 'Escape') {
                        setTempWorkspaceName(workspaceName);
                        setIsEditingWorkspace(false);
                      }
                    }}
                    className="h-7 text-sm"
                    autoFocus
                  />
                  <button
                    onClick={handleWorkspaceNameSave}
                    className="p-1 hover:bg-accent rounded"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-1 min-w-0 group">
                  <span className="font-semibold text-sidebar-foreground truncate">
                    {workspaceName}
                  </span>
                  <button
                    onClick={() => setIsEditingWorkspace(true)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-accent rounded transition-opacity"
                  >
                    <Edit2 className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        {open && !showArchive && (
          <GroupedPageList
            pages={pages}
            groups={groups}
            currentPageId={currentPageId}
            onPageSelect={onPageSelect}
            onOpenInSplitView={onOpenInSplitView}
            onPageCreate={onPageCreate}
            onPageDelete={onPageDelete}
            onPageUpdate={onPageUpdate}
            onGroupCreate={onGroupCreate}
            onGroupUpdate={onGroupUpdate}
            onGroupDelete={onGroupDelete}
          />
        )}
        {open && showArchive && (
          <ArchiveView
            pages={pages}
            onPageUpdate={onPageUpdate}
            onPageDelete={onPageDelete}
          />
        )}
      </SidebarContent>

      {open && (
        <SidebarFooter className="border-t border-sidebar-border p-2">
          <Button
            onClick={() => setShowArchive(!showArchive)}
            variant="ghost"
            className="w-full justify-start gap-2"
          >
            <Archive className="h-4 w-4" />
            {showArchive ? 'Back to Pages' : 'Archive'}
          </Button>
        </SidebarFooter>
      )}

      <div className="absolute top-4 right-2">
        <SidebarTrigger />
      </div>
    </Sidebar>
  );
};
