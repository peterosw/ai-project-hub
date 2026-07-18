export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 px-4 py-10">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Simple Budget Tracker</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Daily, weekly, and monthly budgets in one place.
        </p>
      </div>
      {children}
    </main>
  );
}
