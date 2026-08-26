import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Sign up — InvoiceFlow" };

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <Link href="/" className="mb-10 text-center text-xl font-bold">
        Invoice<span className="text-emerald-400">Flow</span>
      </Link>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
        <h1 className="mb-6 text-center text-xl font-bold">
          Create your free account
        </h1>
        <AuthForm mode="signup" />
      </div>
    </main>
  );
}
