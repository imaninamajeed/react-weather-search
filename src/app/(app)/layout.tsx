import { OfflineBanner } from "@/components/pwa/offline-banner";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarMemory } from "@/components/layout/sidebar-memory";
import { SidebarProvider } from "@/components/ui/sidebar";
import { MainNav } from "@/components/layout/main-nav";
import { AppHeader } from "@/components/layout/app-header";

/** The app's shell: sidebar (md up; its footer carries About and the credits), header with the breadcrumb, and the phone's tab bar, where About is the fifth tab. */
export default function AppLayout({ children, crumbs }: LayoutProps<"/">) {
  return (
    <>
      {/* The sidebar is the app's navigation from md up; a phone has no sidebar, only the bottom tab bar. */}
      <SidebarProvider data-shell className="min-h-0 flex-1">
        <SidebarMemory />
        <AppSidebar />
        {/*
          Room for the bottom tab bar, which only exists below md. A page that marks its `main` with
          `data-screen` (Alerts) is held to the height of the screen, so a long list scrolls inside
          the page instead of moving it.
        */}
        <div
          data-column
          className="flex min-w-0 flex-1 flex-col pb-17 has-[>main[data-screen]]:h-dvh md:pb-0"
        >
          <OfflineBanner />
          <AppHeader crumbs={crumbs} />
          {children}
        </div>
      </SidebarProvider>
      <MainNav />
    </>
  );
}
