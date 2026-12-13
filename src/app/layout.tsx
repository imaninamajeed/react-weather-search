import type { Metadata, Viewport } from "next";
import { Outfit, Oxanium } from "next/font/google";
import { Suspense } from "react";
import { SkipLink } from "@/components/layout/skip-link";
import { DocumentLanguage } from "@/lib/i18n/client";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { SearchHost } from "@/components/search/search-host";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import { cn } from "@/lib/utils";
import { themeScript } from "@/lib/theme/auto";
import { HomeSun } from "@/components/theme/home-sun";
import { ThemeProvider } from "@/components/theme/theme-provider";

// The app uses exactly two faces, both from the shadcn preset: Outfit for text, Oxanium for headings and data labels.
const oxaniumHeading = Oxanium({ subsets: ["latin"], variable: "--font-heading" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  applicationName: "Isobar",
  appleWebApp: { capable: true, title: "Isobar", statusBarStyle: "default" },
  title: {
    default: "Isobar — weather, alerts and forecast confidence",
    template: "%s · Isobar",
  },
  description:
    "Forecasts, severe-weather alerts, forecast confidence, 30-year climate comparison and live radar for the locations you care about.",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6fbfd" },
    { media: "(prefers-color-scheme: dark)", color: "#080e16" },
  ],
};

/**
 * The document and what every page shares: theme, tooltips, toasts, the search palette and the
 * service worker. The sidebar, header and footer belong to the `(app)` route group's layout, so a
 * page outside it (the welcome page) stands alone.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", "font-sans", outfit.variable, oxaniumHeading.variable)}
    >
      <body className="flex min-h-full flex-col">
        {/* Sets the theme before anything paints; the provider keeps it current afterwards. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <ThemeProvider>
          {/* Home's sunrise and sunset, for the "Auto (Time)" theme. It reads the cookie. */}
          <Suspense fallback={null}>
            <HomeSun />
          </Suspense>
          <TooltipProvider>
            <SkipLink />
            {children}
            <SearchHost />
            <Toaster />
            <ServiceWorkerRegister />
            <DocumentLanguage />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
