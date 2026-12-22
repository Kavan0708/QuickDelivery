import { useCallback, useEffect, useState } from "react";
import { errorText } from "./api";
// Loads data now and again every few seconds, so panels stay up to date.
export default function usePoll(loader, ms = 10000) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    try { setData(await loader()); setError(""); } catch (e) { setError(errorText(e)); }
  }, [loader]);
  useEffect(() => {
    setData(null);
    reload();
    const timer = setInterval(reload, ms);
    return () => clearInterval(timer);
  }, [reload, ms]);
  return { data, error, reload };
}
