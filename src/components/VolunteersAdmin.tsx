import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { tel } from "@/lib/site";

export function VolunteersAdmin() {
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["volunteer-submissions"],
    queryFn: api.volunteers.list,
  });
  return <div><h2 className="text-2xl font-semibold text-primary">Volunteer Registrations ({data.length})</h2>
    {isLoading && <p className="mt-4 text-muted-foreground">Loading…</p>}
    {isError && <p role="alert" className="mt-4 text-destructive">Could not load volunteer registrations.</p>}
    {!isLoading && !isError && !data.length && <p className="mt-4 text-muted-foreground">No registrations yet.</p>}
    <ul className="mt-5 divide-y divide-border">{data.map(row => <li key={row.id} className="py-5"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xl font-semibold text-primary">{row.full_name}</h3><span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">{row.interest}</span></div><p className="mt-2 text-sm text-muted-foreground">{row.city} · {new Date(row.created_at).toLocaleString()}</p><div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm"><a className="text-trust" href={tel(row.phone)}>{row.phone}</a><a className="break-all text-trust" href={`mailto:${row.email}`}>{row.email}</a></div></li>)}</ul>
  </div>;
}