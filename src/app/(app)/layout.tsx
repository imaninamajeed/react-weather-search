import Link from "next/link";
import { Text } from "@/lib/i18n/text";
import { OfflineBanner } from "@/components/pwa/offline-banner";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarMemory } from "@/components/layout/sidebar-memory";
import { SidebarProvider } from "@/components/ui/sidebar";
import { MainNav } from "@/components/layout/main-nav";
import { AppHeader } from "@/components/layout/app-header";

/** The app's shell: sidebar (md up; its footer carries About and the credits), header with the breadcrumb, and the phone's tab bar. */
export default function AppLayout({ children, crumbs }: LayoutProps<"/">) {
  return (
    <>
      {/* The sidebar is the app's navigation from md up; a phone has no sidebar, only the bottom tab bar. */}
      <SidebarProvider data-shell className="min-h-0 flex-1">
        <SidebarMemory />
        <AppSidebar />
        {/* Room for the bottom tab bar, which only exists below md. */}
        <div data-column className="flex min-w-0 flex-1 flex-col pb-17 md:pb-0">
          <OfflineBanner />
          <AppHeader crumbs={crumbs} />
          {children}
          {/* A phone has no sidebar, so the way to About (sources, methods, privacy) is here. */}
          <footer className="px-4 pb-4 text-center text-xs text-muted-foreground md:hidden">
            <Link
              href="/about"
              data-touch-target
              className="underline decoration-border underline-offset-4"
            >
              <Text id="nav.aboutIsobar" />
            </Link>
          </footer>
        </div>
      </SidebarProvider>
      <MainNav />
    </>
  );
}
