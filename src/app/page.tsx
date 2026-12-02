import { redirect } from "next/navigation";
import { getProfile, ROLE_HOME } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function Home() {
  const profile = await getProfile();
  if (profile) redirect(ROLE_HOME[profile.role]);

  // Logged in but no profile row found (the proxy already sends logged-out users to /login)
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-xl font-bold">We could not load your profile</h1>
      <p className="text-muted">Please log out and log in again. If this keeps happening, contact the station.</p>
      <LogoutButton />
    </main>
  );
}