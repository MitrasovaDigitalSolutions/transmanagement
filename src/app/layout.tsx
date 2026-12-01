import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { getPublicCompanySetting } from "@/features/company-settings/repositories/company-setting.repository";
import { resolveCompanyDisplayName } from "@/features/company-settings/utils/company-brand";
import { ProgressProvider } from "@/providers/progress-provider";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const company = await getPublicCompanySetting();
  const brandName = resolveCompanyDisplayName(company.name);

  return {
    title: {
      default: brandName,
      template: `%s | ${brandName}`,
    },
    description:
      "Sistem manajemen operasional armada kendaraan, crew, dokumen, dan jadwal perjalanan.",
  };
}

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({
  children,
}: RootLayoutProps): React.JSX.Element {
  return (
    <html
      lang="id"
      className={plusJakartaSans.variable}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          <QueryProvider>
            <ProgressProvider>
              {children}
              <Toaster position="top-right" richColors closeButton />
            </ProgressProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
