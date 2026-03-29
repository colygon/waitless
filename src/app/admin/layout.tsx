import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-bold">
              Waitless Admin
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link
                href="/admin/menu"
                className="text-muted-foreground hover:text-foreground"
              >
                Menu
              </Link>
              <Link
                href="/admin/tables"
                className="text-muted-foreground hover:text-foreground"
              >
                Tables
              </Link>
              <Link
                href="/admin/setup"
                className="text-muted-foreground hover:text-foreground"
              >
                Setup
              </Link>
            </nav>
          </div>
          <Link
            href="/dashboard"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Dashboard
          </Link>
        </div>
      </header>
      {children}
    </div>
  );
}
