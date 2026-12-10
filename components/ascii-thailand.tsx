"use client";
import { useEffect, useRef, useState } from "react";
import { thailandFrame, thailandHeight } from "@/lib/ascii-thailand.mjs";

export function AsciiThailand({compact = false}:{compact?:boolean}) {
 const [frame, setFrame] = useState(() => thailandFrame(-1, compact));
 const scan = useRef(0);

 useEffect(() => {
  if (compact) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer: ReturnType<typeof setInterval> | undefined;
  function sync() {
   clearInterval(timer);
   if (motion.matches || document.hidden) return;
   timer = setInterval(() => { setFrame(thailandFrame(scan.current)); scan.current = (scan.current + 1) % (thailandHeight + 8); }, 140);
  }
  sync();
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  return () => { clearInterval(timer); motion.removeEventListener('change', sync); document.removeEventListener('visibilitychange', sync); };
 }, [compact]);

 return <div className={compact ? "ascii-thailand ascii-thailand-compact" : "ascii-thailand"} aria-hidden={compact || undefined}><pre role={compact ? undefined : "img"} aria-label={compact ? undefined : "แผนที่ประเทศไทยแบบ ASCII"}>{frame}</pre></div>;
}
