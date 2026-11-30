import type { ReactNode } from "react";

interface PublicLayoutProps {
  children: ReactNode;
}

export default function PublicLayout({
  children,
}: PublicLayoutProps): React.JSX.Element {
  return (
    <div className="min-h-screen bg-background text-foreground">{children}</div>
  );
}
