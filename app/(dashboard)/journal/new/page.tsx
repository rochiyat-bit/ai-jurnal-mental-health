import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import JournalFormClient from "./JournalFormClient";

export default async function NewJournalEntryPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">New Journal Entry</h1>
        <p className="text-gray-600 mt-2">
          Record your thoughts, feelings, and daily activities
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-6">
        <JournalFormClient />
      </div>
    </div>
  );
}
