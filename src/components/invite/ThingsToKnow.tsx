"use client";

import { useInvite } from "@/lib/invite";

export function ThingsToKnow() {
  const { wedding, t } = useInvite();
  const items = wedding.data.thingsToKnow || [];
  const data = wedding.data;
  if (items.length === 0 && !data.hashtag && !data.instagramUrl) return null;

  return (
    <section className="px-4 py-12" aria-labelledby="things-to-know-heading">
      <h2
        id="things-to-know-heading"
        className="mb-6 text-center text-2xl font-semibold text-[var(--kt-maroon-deep,#4A0E1E)]"
      >
        {data.thingsToKnowIntro || t("invite.things.title")}
      </h2>
      <ul className="mx-auto grid max-w-lg gap-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-[16px] border border-[rgba(184,128,26,.35)] bg-[#FFF8EA] p-4"
          >
            <p className="font-semibold text-[var(--kt-ink,#2B1418)]">{item.title}</p>
            <p className="mt-1 text-sm text-[var(--kt-muted,#6B4A45)]">{item.text}</p>
          </li>
        ))}
      </ul>
      {(data.hashtag || data.instagramUrl) && (
        <p className="mt-6 text-center text-sm text-[var(--kt-muted,#6B4A45)]">
          {data.hashtag && <span>{data.hashtag}</span>}
          {data.instagramUrl && (
            <>
              {" "}
              <a
                href={data.instagramUrl}
                className="underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            </>
          )}
        </p>
      )}
    </section>
  );
}