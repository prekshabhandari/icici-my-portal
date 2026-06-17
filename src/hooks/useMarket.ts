import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMovers, getQuotes, type Quote } from "@/lib/market.functions";

export function useQuotes(symbols: string[], refetchMs = 30000) {
  const fn = useServerFn(getQuotes);
  return useQuery({
    queryKey: ["quotes", symbols.join(",")],
    queryFn: async () => (await fn({ data: { symbols } })).quotes as Quote[],
    refetchInterval: refetchMs,
    staleTime: refetchMs / 2,
    enabled: symbols.length > 0,
  });
}

export function useMovers(refetchMs = 60000) {
  const fn = useServerFn(getMovers);
  return useQuery({
    queryKey: ["movers"],
    queryFn: async () => fn(),
    refetchInterval: refetchMs,
    staleTime: refetchMs / 2,
  });
}

export const INDEX_SYMBOLS = ["^NSEI", "^BSESN", "^NSEBANK", "INR=X", "GC=F", "SI=F"];
