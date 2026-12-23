import { useCallback, useEffect, useState } from 'react';

/** Demo helper: true for `ms` after mounting and after each reload(), so pages can show their skeletons. */
export function useDemoLoading(ms = 600): [loading: boolean, reload: () => void] {
  const [run, setRun] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [run, ms]);
  return [loading, useCallback(() => setRun((n) => n + 1), [])];
}
