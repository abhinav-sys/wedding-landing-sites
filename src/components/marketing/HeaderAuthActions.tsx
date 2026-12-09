"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";

type MeUser = {
  id: string;
  role: "user" | "admin";
} | null;

export function HeaderAuthActions() {
  const [user, setUser] = useState<MeUser>(null);

  useEffect(() => {
    let active = true;
    void fetch("/api/me", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { user?: MeUser } | null) => {
        if (active && json?.user) setUser(json.user);
      })
      .catch(() => {
        /* unauthenticated */
      });
    return () => {
      active = false;
    };
  }, []);

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <Button href="/dashboard" variant="secondary" size="sm">
          Dashboard
        </Button>
        {user.role === "admin" && (
          <Button href="/admin" variant="ghost" size="sm" className="hidden sm:inline-flex">
            Admin
          </Button>
        )}
        <form action="/api/auth/logout" method="post">
          <Button type="submit" variant="primary" size="sm">
            Sign out
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button href="/login" variant="ghost" size="sm">
        Sign in
      </Button>
      <Button href="/login?template=royal-temple" variant="primary" size="sm" className="hidden sm:inline-flex">
        Create invite
      </Button>
    </div>
  );
}
