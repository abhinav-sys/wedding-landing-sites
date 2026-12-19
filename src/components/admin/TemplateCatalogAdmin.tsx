"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Card, Input, Select, Toast } from "@/components/ui";
import type { CatalogEntry } from "@/lib/template-catalog";

export function TemplateCatalogAdmin() {
  const [rows, setRows] = useState<CatalogEntry[]>([]);
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    fetch("/api/admin/templates")
      .then((r) => r.json())
      .then((j) => setRows(j.templates || []))
      .catch(() => setMessage("Could not load templates"));
  }, []);

  const edit = (id: string, patch: Partial<CatalogEntry>) =>
    setRows((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  async function save(row: CatalogEntry) {
    setBusyId(row.id);
    setMessage("");
    const res = await fetch("/api/admin/templates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: row.id, name: row.name, tier: row.tier, priceInr: row.priceInr,
        status: row.status, listed: row.listed,
      }),
    });
    setBusyId("");
    setMessage(res.ok ? `Saved ${row.name}` : "Save failed");
  }

  return (
    <div className="space-y-3">
      {message && <Toast message={message} onDismiss={() => setMessage("")} />}
      <p className="text-sm opacity-70">
        Price, tier and visibility for every template. Changes apply to new checkouts immediately.
      </p>
      {rows.map((row) => (
        <Card key={row.id} className="flex flex-wrap items-center gap-3 p-3">
          <div className="min-w-[10rem] flex-1">
            <div className="font-medium">{row.name}</div>
            <div className="text-xs opacity-60">{row.id}</div>
          </div>
          <Badge>{row.status.replace("_", " ")}</Badge>
          <Select value={row.tier} onChange={(e) => edit(row.id, { tier: e.target.value as CatalogEntry["tier"] })}>
            <option value="standard">Standard</option>
            <option value="premium">Premium</option>
            <option value="luxury">Luxury</option>
          </Select>
          <Input
            type="number"
            className="w-28"
            value={row.priceInr}
            onChange={(e) => edit(row.id, { priceInr: Math.max(0, Math.round(Number(e.target.value))) })}
          />
          <Select value={row.status} onChange={(e) => edit(row.id, { status: e.target.value as CatalogEntry["status"] })}>
            <option value="live">Live</option>
            <option value="coming_soon">Coming soon</option>
            <option value="hidden">Hidden</option>
          </Select>
          <label className="flex items-center gap-1 text-xs">
            <input type="checkbox" checked={row.listed} onChange={(e) => edit(row.id, { listed: e.target.checked })} />
            Listed
          </label>
          <Button onClick={() => save(row)} disabled={busyId === row.id}>
            {busyId === row.id ? "Saving…" : "Save"}
          </Button>
        </Card>
      ))}
    </div>
  );
}
