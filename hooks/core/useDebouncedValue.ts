/**
 * hooks/core/useDebouncedValue.ts
 * Returns `value` after it has stopped changing for `delay` ms. Use it to
 * keep a search box responsive while sending one request per pause, not one
 * per keystroke.
 *
 *   const [search, setSearch] = useState("");
 *   const debounced = useDebouncedValue(search, 400);
 *   useInvoices({ q: debounced });
 */
import { useEffect, useState } from "react";

export function useDebouncedValue<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
