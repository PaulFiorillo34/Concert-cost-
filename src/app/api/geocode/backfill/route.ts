import { NextResponse } from "next/server";
import { getGeocodeProvider } from "@/lib/journey/geocoding";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: concerts } = await supabase.from("concerts").select("*");
  if (!concerts?.length) {
    return NextResponse.json({ geocoded: 0, failed: 0 });
  }

  const { data: existing } = await supabase
    .from("concert_locations")
    .select("concert_id");

  const hasLoc = new Set((existing ?? []).map((e) => e.concert_id));
  const provider = getGeocodeProvider();
  let geocoded = 0;
  let failed = 0;

  for (const c of concerts) {
    if (hasLoc.has(c.id)) continue;

    const result = await provider.geocode({
      venue: c.venue,
      city: c.city,
      state: c.state,
      country: c.country ?? "US",
    });

    if (!result) {
      failed += 1;
      continue;
    }

    await supabase.from("concert_locations").insert({
      concert_id: c.id,
      latitude: result.latitude,
      longitude: result.longitude,
      formatted_address: result.formattedAddress,
      country: result.country,
      geocode_source: result.source,
      geocode_place_id: result.placeId,
      geocode_status: "ok",
    });
    geocoded += 1;
  }

  return NextResponse.json({ geocoded, failed });
}
