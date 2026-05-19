import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getActiveProvider } from "@/lib/weather/providers";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    concertDate?: string;
    city?: string;
    state?: string;
  };

  if (!body.concertDate || !body.city || !body.state) {
    return NextResponse.json(
      { error: "Missing concertDate, city, or state" },
      { status: 400 },
    );
  }

  const provider = getActiveProvider();
  if (!provider) {
    return NextResponse.json({ manualFallback: true });
  }

  try {
    const result = await provider.lookup({
      date: body.concertDate,
      city: body.city,
      state: body.state,
    });

    if (!result) {
      return NextResponse.json({ manualFallback: true });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ manualFallback: true });
  }
}
