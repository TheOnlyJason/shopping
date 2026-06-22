import { login } from "../actions";

type SearchParams = Promise<{ error?: string; from?: string }>;

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { error, from } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <p className="eyebrow text-center">Atelier Dai</p>
        <h1 className="font-display mt-2 text-center text-4xl">Studio access</h1>
        <form action={login} className="mt-10 space-y-4">
          <input type="hidden" name="from" value={from ?? "/admin"} />
          <input
            type="password"
            name="password"
            placeholder="Password"
            autoFocus
            required
            className="w-full border border-line bg-paper px-4 py-3.5 text-sm outline-none focus:border-ink"
          />
          {error && (
            <p className="text-sm text-red-700">Incorrect password.</p>
          )}
          <button
            type="submit"
            className="w-full bg-ink py-3.5 text-xs uppercase tracking-[0.18em] text-paper"
          >
            Enter studio
          </button>
        </form>
      </div>
    </div>
  );
}
