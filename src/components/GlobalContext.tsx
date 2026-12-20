"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export type CursorMode = "default" | "hover" | "view" | "play";

interface GlobalContextValue {
  scrollProgressRef: React.MutableRefObject<number>;
  scrollVelocityRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  webglSupported: boolean;
  loaderDone: boolean;
  setLoaderDone: (done: boolean) => void;
  cursorMode: CursorMode;
  setCursorMode: (mode: CursorMode) => void;
  transitionActive: boolean;
  navigateWithTransition: (href: string) => void;
  lenisRef: React.MutableRefObject<Lenis | null>;
}

const GlobalContext = createContext<GlobalContextValue | null>(null);

export function GlobalProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const lenisRef = useRef<Lenis | null>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [loaderDone, setLoaderDoneState] = useState(false);
  const [cursorMode, setCursorMode] = useState<CursorMode>("default");
  const [transitionActive, setTransitionActive] = useState(false);

  const setLoaderDone = useCallback((done: boolean) => {
    setLoaderDoneState(done);
    if (done && typeof window !== "undefined") {
      try {
        sessionStorage.setItem("markrise_loader_seen", "1");
      } catch {
        // Ignore storage restrictions
      }
    }
  }, []);

  // Detect reduced motion, WebGL capability, and loader session status
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMqChange);

    // Check WebGL support
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      setWebglSupported(Boolean(gl));
    } catch {
      setWebglSupported(false);
    }

    // Skip intro loader if already seen this session or reduced motion
    try {
      if (
        mq.matches ||
        sessionStorage.getItem("markrise_loader_seen") === "1" ||
        pathname !== "/"
      ) {
        setLoaderDoneState(true);
      }
    } catch {
      setLoaderDoneState(true);
    }

    return () => {
      mq.removeEventListener("change", onMqChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track normalized mouse coordinates globally (-1 to 1)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Initialize Lenis smooth scroll + GSAP ScrollTrigger sync
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (reducedMotion) {
      const onNativeScroll = () => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / max));
        scrollVelocityRef.current = 0;
      };
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      onNativeScroll();
      return () => window.removeEventListener("scroll", onNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", (e: { progress: number; velocity: number }) => {
      scrollProgressRef.current = Number.isFinite(e.progress) ? e.progress : 0;
      scrollVelocityRef.current = Number.isFinite(e.velocity) ? e.velocity : 0;
      ScrollTrigger.update();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Reset scroll & refresh triggers on route change
  useEffect(() => {
    scrollProgressRef.current = 0;
    scrollVelocityRef.current = 0;
    setCursorMode("default");

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 220);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  const navigateWithTransition = useCallback(
    (href: string) => {
      if (href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
        window.open(href, "_blank", "noopener,noreferrer");
        return;
      }

      if (href.startsWith("#")) {
        const target = document.querySelector(href);
        if (target) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(target as HTMLElement, { offset: -64 });
          } else {
            target.scrollIntoView({ behavior: "smooth" });
          }
        }
        return;
      }

      if (href === pathname) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      if (reducedMotion) {
        router.push(href);
        return;
      }

      setTransitionActive(true);
      window.setTimeout(() => {
        router.push(href);
        window.setTimeout(() => {
          setTransitionActive(false);
        }, 420);
      }, 380);
    },
    [pathname, reducedMotion, router]
  );

  return (
    <GlobalContext.Provider
      value={{
        scrollProgressRef,
        scrollVelocityRef,
        mouseRef,
        reducedMotion,
        webglSupported,
        loaderDone,
        setLoaderDone,
        cursorMode,
        setCursorMode,
        transitionActive,
        navigateWithTransition,
        lenisRef,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
}

export function useGlobal() {
  const ctx = useContext(GlobalContext);
  if (!ctx) {
    throw new Error("useGlobal must be used within GlobalProvider");
  }
  return ctx;
}
