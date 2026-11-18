import { auth } from "@/auth";
import { SignOutButton } from "@/features/identity/presentation/components/sign-out-button";
import { redirect } from "next/navigation";
export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <p className="text-muted-foreground">
        Welcome, {session.user.name || session.user.email}!
      </p>

      <SignOutButton />
    </main>
  );
}
