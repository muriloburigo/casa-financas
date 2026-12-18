import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/dashboard/sidebar";
import { FloatingChat } from "@/components/chat/floating-chat";
import { PeriodProvider } from "@/components/period-context";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/login");

  const user = session!.user ?? {};

  return (
    <PeriodProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar user={user} />
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">{children}</main>
        <FloatingChat />
      </div>
    </PeriodProvider>
  );
}
