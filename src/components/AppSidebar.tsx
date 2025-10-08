import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { PageList } from './PageList';
import { Page } from '@/hooks/usePages';
import { BookOpen } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface AppSidebarProps {
  pages: Page[];
  currentPageId: string | null;
  onPageSelect: (id: string) => void;
  onPageCreate: () => void;
  onPageDelete: (id: string) => void;
}

export const AppSidebar = ({
  pages,
  currentPageId,
  onPageSelect,
  onPageCreate,
  onPageDelete,
}: AppSidebarProps) => {
  const { open } = useSidebar();

  return (
    <Sidebar className={open ? 'w-64' : 'w-16'} collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          {open && (
            <span className="font-semibold text-sidebar-foreground">
              My Workspace
            </span>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        {open && (
          <PageList
            pages={pages}
            currentPageId={currentPageId}
            onPageSelect={onPageSelect}
            onPageCreate={onPageCreate}
            onPageDelete={onPageDelete}
          />
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="flex items-center justify-between">
          {open && <span className="text-sm text-muted-foreground">Theme</span>}
          <ThemeToggle />
        </div>
      </SidebarFooter>

      <div className="absolute top-4 right-2">
        <SidebarTrigger />
      </div>
    </Sidebar>
  );
};
