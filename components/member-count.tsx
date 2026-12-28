"use client";

import { useEffect, useState } from "react";

export default function MemberCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/membership/count", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => {
        if (active && Number.isSafeInteger(result?.count) && result.count >= 0) setCount(result.count);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return <>{count === null ? "—" : count.toLocaleString("fr-FR")}</>;
}
