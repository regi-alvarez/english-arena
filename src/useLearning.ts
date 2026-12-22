import { useEffect, useRef, useState } from "react";
import type { Account } from "./Account";
import { local } from "./storage";
import { initial, type Progress } from "./progress";
import { message, persist } from "./cloud";

export function useLearning(account?: Account) {
  const [status, report] = useState(""),
    [failed, fail] = useState(false);
  const [p, update] = useState(() => {
    if (account) return account.learning?.state ?? initial;
    try {
      return local.load();
    } catch {
      fail(true);
      return initial;
    }
  });
  const revision = useRef(account?.learning?.revision ?? 0);
  const writing = useRef(false),
    pending = useRef<Progress | null>(null);
  useEffect(() => {
    function protect(e: BeforeUnloadEvent) {
      if (writing.current || pending.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, []);
  async function flush() {
    if (!account || writing.current) return;
    writing.current = true;
    fail(false);
    report("Guardando…");
    try {
      while (pending.current) {
        const next = pending.current;
        revision.current = await persist(
          account.profile.id,
          revision.current,
          next,
        );
        if (pending.current === next) pending.current = null;
      }
      report("Guardado en tu cuenta");
    } catch (e) {
      fail(true);
      report("Cambios sin guardar. " + message(e));
    } finally {
      writing.current = false;
    }
  }
  function save(data: Progress) {
    update(data);
    if (account) {
      pending.current = data;
      void flush();
      return;
    }
    try {
      local.save(data);
    } catch {
      fail(true);
    }
  }
  return {
    p,
    save,
    failed,
    status,
    flush,
    unsaved: () => !!pending.current || writing.current,
  };
}
