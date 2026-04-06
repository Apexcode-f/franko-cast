import React from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { cn } from "@/lib/utils";

type AppLayoutProps = {
  children: React.ReactNode;
  container?: boolean;
  className?: string;
  contentClassName?: string;
};

export function AppLayout({ children, container = false, className, contentClassName }: AppLayoutProps): JSX.Element {
  function TriggerBar() {
    const { open, openMobile } = useSidebar();
    if (!open && !openMobile) {
      return (
        <div className="sticky top-0 left-0 p-4 z-50 md:absolute pointer-events-none">
          <div className="inline-flex bg-background/80 backdrop-blur-md border border-border shadow-lg rounded-xl p-1 pointer-events-auto">
            <SidebarTrigger className="h-10 w-10 md:h-12 md:w-12 z-[50]" />
          </div>
        </div>
      );
    }
    return null;
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset className={cn("overflow-x-hidden relative min-h-screen", className)}>
        <TriggerBar />
        {/* Content Area */}
        <main className={cn(
          "w-full flex-1",
          container && "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12",
          contentClassName
        )}>
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
//