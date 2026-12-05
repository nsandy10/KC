"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import KcLoader from "@/components/KcLoader";

const NAV_MS = 2000; // going to another page: loader shows for at least 2 seconds
const SAME_PAGE_MS = 1000; // clicking on the same page (e.g. the language toggle): 1 second
const SWITCH_MS = 700; // switches between cracker, flower pot and chakra while loading
const SAFETY_MS = 10000; // hides the loader if nothing changes

// Shows a loader from the moment a member clicks a link or submits a form.
// Going to another page: stays until the new page has rendered and 2 seconds have passed.
// Same page: stays for 1 second.
export default function RouteLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Shown on the first page open too, so it is visible from the start.
  const [loading, setLoading] = useState(true);
  const [variant, setVariant] = useState(0);
  const startedAt = useRef(0);
  const minMs = useRef(NAV_MS);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>();

  const finish = () => {
    startedAt.current = 0;
    setLoading(false);
  };

  // First page open: keep the loader for the full 2 seconds.
  useEffect(() => {
    startedAt.current = Date.now();
    minMs.current = NAV_MS;
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(finish, NAV_MS);
  }, []);

  // The new page has rendered: hide once the minimum time has passed.
  useEffect(() => {
    if (!startedAt.current) return;
    const wait = Math.max(0, minMs.current - (Date.now() - startedAt.current));
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(finish, wait);
  }, [pathname, searchParams]);

  // Start listening for link clicks and form submits.
  useEffect(() => {
    const show = (samePage: boolean) => {
      startedAt.current = Date.now();
      minMs.current = samePage ? SAME_PAGE_MS : NAV_MS;
      setLoading(true);
      clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(finish, samePage ? SAME_PAGE_MS : SAFETY_MS);
    };

    const onClick = (e: MouseEvent) => {
      // Next's <Link> calls preventDefault() before this listener runs, so defaultPrevented is not checked here.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target as Element | null;
      const a = target?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const samePage = url.pathname === window.location.pathname && url.search === window.location.search;
      show(samePage);
    };

    const onSubmit = (e: Event) => {
      // Forms marked data-same-page stay on the same page (e.g. the language toggle).
      const form = e.target as HTMLFormElement | null;
      show(!!form?.hasAttribute?.("data-same-page"));
    };

    document.addEventListener("click", onClick);
    document.addEventListener("submit", onSubmit);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("submit", onSubmit);
      clearTimeout(hideTimer.current);
    };
  }, []);

  // While loading, switch between the three loaders.
  useEffect(() => {
    if (!loading) return;
    const id = setInterval(() => setVariant((v) => (v + 1) % 3), SWITCH_MS);
    return () => clearInterval(id);
  }, [loading]);

  if (!loading) return null;
  return <KcLoader variant={variant} />;
}
