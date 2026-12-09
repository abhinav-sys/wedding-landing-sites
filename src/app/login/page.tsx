import { LoginClient } from "./LoginClient";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const showDemoLogin =
    process.env.NODE_ENV !== "production" || process.env.KALASH_FORCE_LOCAL === "1";

  return <LoginClient showDemoLogin={showDemoLogin} />;
}
