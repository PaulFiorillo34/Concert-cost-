import type { GeocodeProvider, GeocodeRequest, GeocodeResult } from "./types";

const USER_AGENT =
  process.env.NOMINATIM_USER_AGENT ??
  "ConcertCostTracker/1.0 (local-dev)";

let lastRequestAt = 0;

async function throttle(): Promise<void> {
  const now = Date.now();
  const wait = Math.max(0, 1100 - (now - lastRequestAt));
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();
}

export const nominatimProvider: GeocodeProvider = {
  id: "nominatim",
  async geocode(req: GeocodeRequest): Promise<GeocodeResult | null> {
    await throttle();

    const parts = [req.venue, req.city, req.state, req.country ?? "US"].filter(
      Boolean,
    );
    const q = parts.join(", ");

    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", q);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");
    url.searchParams.set("addressdetails", "1");

    const res = await fetch(url.toString(), {
      headers: { "User-Agent": USER_AGENT },
      next: { revalidate: 0 },
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      lat: string;
      lon: string;
      display_name: string;
      place_id: number;
      address?: { country_code?: string };
    }[];

    const hit = data[0];
    if (!hit) return null;

    return {
      latitude: parseFloat(hit.lat),
      longitude: parseFloat(hit.lon),
      formattedAddress: hit.display_name,
      placeId: String(hit.place_id),
      country: (hit.address?.country_code ?? req.country ?? "us").toUpperCase(),
      source: "nominatim",
    };
  },
};
