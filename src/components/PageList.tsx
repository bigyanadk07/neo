import { FileText, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Page } from '@/hooks/usePages';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface PageListProps {
  pages: Page[];
  currentPageId: string | null;
  onPageSelect: (id: string) => void;
  onPageCreate: () => void;
  onPageDelete: (id: string) => void;
}

export const PageList = ({
  pages,
  currentPageId,
  onPageSelect,
  onPageCreate,
  onPageDelete,
}: PageListProps) => {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-subtle-border">
        <Button
          onClick={onPageCreate}
          className="w-full justify-start gap-2"
          variant="ghost"
        >
          <Plus className="h-4 w-4" />
          <span>New Page</span>
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {pages.map((page) => (
          <div
            key={page.id}
            className={`
              group flex items-center justify-between gap-2 px-3 py-2 rounded-md cursor-pointer
              transition-colors duration-200
              ${currentPageId === page.id 
                ? 'bg-accent text-accent-foreground' 
                : 'hover:bg-hover-background'
              }
            `}
            onClick={() => onPageSelect(page.id)}
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <FileText className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
              <span className="text-sm truncate">{page.title}</span>
            </div>
            
            {pages.length > 1 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete page?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete "{page.title}". This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onPageDelete(page.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
