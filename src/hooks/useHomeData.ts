import { useQuery } from "@tanstack/react-query";
import { fetchHomeData, HomeApiResponse } from "@/lib/api";

/**
 * Fetches all home page data (banners, categories, promos, product carousels)
 * from the backend in a single request.
 *
 * Note: the backend uses a self-signed cert on localhost:5000. The browser
 * may block it the first time — the user needs to accept the cert by visiting
 * https://localhost:5000 once.
 */
export function useHomeData() {
  return useQuery<HomeApiResponse>({
    queryKey: ["home-data"],
    queryFn: ({ signal }) => fetchHomeData(signal),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
