import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { logout } from "@/lib/actions/auth-actions";
import { BottomNav } from "@/components/bottom-nav";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
      <header className="flex items-center justify-between px-4 pb-2 pt-4">
        <div>
          <p className="text-xs text-muted-foreground">Simple Budget Tracker</p>
          <p className="text-sm font-medium">
            Hi, {session.user.name ?? "there"}
          </p>
        </div>
        <form action={logout}>
          <Button variant="ghost" size="icon" type="submit" title="Log out">
            <LogOut className="size-4" />
          </Button>
        </form>
      </header>
      <main className="flex-1 px-4 pb-24">{children}</main>
      <BottomNav />
    </div>
  );
}
