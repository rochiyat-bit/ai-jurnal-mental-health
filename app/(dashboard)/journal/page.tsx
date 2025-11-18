import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import JournalListClient from "./JournalListClient";

export default async function JournalPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4">
      <JournalListClient />
    </div>
  );
}
