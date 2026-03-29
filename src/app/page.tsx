import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Waitless</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          AI-powered restaurant ordering
        </p>
      </div>
      <div className="flex gap-3">
        <Link
          href="/login"
          className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted"
        >
          Staff Login
        </Link>
      </div>
    </div>
  );
}
