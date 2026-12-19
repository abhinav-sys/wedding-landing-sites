"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge, Button, Card, Input, Select, Toast } from "@/components/ui";
import type { CatalogBadge, CatalogEntry, CatalogStatus, PriceTier } from "@/lib/template-catalog";

const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);

export function TemplateCatalogAdmin() {
  const [tiers, setTiers] = useState<PriceTier[]>([]);
  const [rows, setRows] = useState<CatalogEntry[]>([]);
  const [newName, setNewName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(
    () =>
      fetch("/api/admin/templates")
        .then((r) => r.json())
        .then((j) => {
          setTiers(j.tiers || []);
          setRows(j.templates || []);
        })
        .catch(() => setMessage("Could not load templates")),
    [],
  );
  useEffect(() => void load(), [load]);

  const editRow = (id: string, patch: Partial<CatalogEntry>) =>
    setRows((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const editTier = (id: string, patch: Partial<PriceTier>) =>
    setTiers((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  async function send(key: string, url: string, method: string, body: unknown, done: string) {
    setBusy(key);
    setMessage("");
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      if (!res.ok) return setMessage(json.error || "Save failed");
      await load();
      setMessage(done);
    } finally {
      setBusy("");
    }
  }

  const saveTier = (t: PriceTier) =>
    send(
      t.id,
      "/api/admin/tiers",
      "PUT",
      { ...t, features: t.features.map((f) => f.trim()).filter(Boolean) },
      `Saved ${t.name}`,
    );

  function addTier() {
    const id = slugify(newName);
    if (id.length < 2 || tiers.some((t) => t.id === id)) return setMessage("Pick a new, longer name");
    setNewName("");
    void saveTier({
      id,
      name: newName.trim(),
      priceInr: 499,
      description: "",
      features: [],
      sort: Math.max(0, ...tiers.map((t) => t.sort)) + 10,
      active: true,
    });
  }

  return (
    <div className="space-y-6">
      {message && <Toast message={message} onDismiss={() => setMessage("")} />}

      <section className="space-y-3">
        <h2 className="text-base font-semibold">Price categories</h2>
        <p className="text-sm opacity-70">
          Each category is a tab on the templates page and a card under Pricing, once it has a public design.
        </p>
        {tiers.map((t) => (
          <Card key={t.id} className="grid gap-3 p-3 sm:grid-cols-[1fr_8rem_6rem]">
            <label className="text-xs">
              Name
              <Input value={t.name} onChange={(e) => editTier(t.id, { name: e.target.value })} />
            </label>
            <label className="text-xs">
              Price (₹)
              <Input type="number" value={t.priceInr} onChange={(e) => editTier(t.id, { priceInr: Math.round(Number(e.target.value)) })} />
            </label>
            <label className="text-xs">
              Order
              <Input type="number" value={t.sort} onChange={(e) => editTier(t.id, { sort: Math.round(Number(e.target.value)) })} />
            </label>
            <label className="text-xs sm:col-span-3">
              Short description
              <Input value={t.description} onChange={(e) => editTier(t.id, { description: e.target.value })} />
            </label>
            <label className="text-xs sm:col-span-3">
              What is included, one per line
              <textarea
                className="mt-1 w-full rounded-[var(--p-r-sm)] border border-[var(--p-border)] bg-[var(--p-surface)] p-2 text-sm"
                rows={4}
                value={t.features.join("\n")}
                onChange={(e) => editTier(t.id, { features: e.target.value.split("\n") })}
              />
            </label>
            <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
              <label className="flex items-center gap-1 text-xs">
                <input type="checkbox" checked={t.active} onChange={(e) => editTier(t.id, { active: e.target.checked })} />
                Active
              </label>
              <Button onClick={() => void saveTier(t)} disabled={busy === t.id}>Save category</Button>
              <Button
                variant="secondary"
                onClick={() =>
                  window.confirm(`Delete the ${t.name} category?`) &&
                  void send(t.id, `/api/admin/tiers?id=${t.id}`, "DELETE", null, `Deleted ${t.name}`)
                }
              >
                Delete
              </Button>
            </div>
          </Card>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <Input placeholder="New category name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <Button onClick={addTier}>Add category</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold">Designs</h2>
        <p className="text-sm opacity-70">
          Leave price blank to use the category price. A design is public when it is Listed, Live and in an active category.
        </p>
        {rows.map((row) => (
          <Card key={row.id} className="flex flex-wrap items-center gap-3 p-3">
            <div className="min-w-[10rem] flex-1">
              <Input value={row.name} aria-label="Name" onChange={(e) => editRow(row.id, { name: e.target.value })} />
              <div className="mt-1 text-xs opacity-60">{row.id}</div>
            </div>
            <Badge>₹{row.priceOverride ?? tiers.find((t) => t.id === row.tier)?.priceInr}</Badge>
            <Select aria-label="Category" value={row.tier} onChange={(e) => editRow(row.id, { tier: e.target.value })}>
              {tiers.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </Select>
            <Input
              type="number"
              className="w-28"
              aria-label="Own price"
              placeholder="Category"
              value={row.priceOverride ?? ""}
              onChange={(e) => editRow(row.id, { priceOverride: e.target.value ? Math.round(Number(e.target.value)) : null })}
            />
            <Select aria-label="Status" value={row.status} onChange={(e) => editRow(row.id, { status: e.target.value as CatalogStatus })}>
              <option value="live">Live</option>
              <option value="coming_soon">Coming soon</option>
              <option value="hidden">Hidden</option>
            </Select>
            <Select aria-label="Mark" value={row.badge} onChange={(e) => editRow(row.id, { badge: e.target.value as CatalogBadge })}>
              <option value="">No mark</option>
              <option value="new">New</option>
              <option value="popular">Popular</option>
            </Select>
            <Input
              type="number"
              className="w-20"
              aria-label="Order"
              value={row.sort}
              onChange={(e) => editRow(row.id, { sort: Math.round(Number(e.target.value)) })}
            />
            <label className="flex items-center gap-1 text-xs">
              <input type="checkbox" checked={row.listed} onChange={(e) => editRow(row.id, { listed: e.target.checked })} />
              Listed
            </label>
            <Button
              disabled={busy === row.id}
              onClick={() =>
                void send(
                  row.id,
                  "/api/admin/templates",
                  "PATCH",
                  {
                    id: row.id, name: row.name, tier: row.tier, priceOverride: row.priceOverride,
                    status: row.status, listed: row.listed, badge: row.badge, sort: row.sort,
                  },
                  `Saved ${row.name}`,
                )
              }
            >
              {busy === row.id ? "Saving…" : "Save"}
            </Button>
          </Card>
        ))}
      </section>
    </div>
  );
}
