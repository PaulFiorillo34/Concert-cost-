import { NextResponse } from "next/server";
import { getGeocodeProvider } from "@/lib/journey/geocoding";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    venue?: string;
    city?: string;
    state?: string;
    country?: string;
    concertId?: string;
  };

  if (!body.city || !body.state) {
    return NextResponse.json(
      { error: "Missing city or state" },
      { status: 400 },
    );
  }

  const provider = getGeocodeProvider();
  const result = await provider.geocode({
    venue: body.venue,
    city: body.city,
    state: body.state,
    country: body.country ?? "US",
  });

  if (!result) {
    return NextResponse.json({ failed: true });
  }

  if (body.concertId) {
    await supabase.from("concert_locations").upsert(
      {
        concert_id: body.concertId,
        latitude: result.latitude,
        longitude: result.longitude,
        formatted_address: result.formattedAddress,
        country: result.country,
        geocode_source: result.source,
        geocode_place_id: result.placeId,
        geocode_status: "ok",
        geocoded_at: new Date().toISOString(),
      },
      { onConflict: "concert_id" },
    );
  }

  return NextResponse.json(result);
}
