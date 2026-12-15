import { NextRequest, NextResponse } from "next/server";
import { isAuthorized } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Place = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  websiteUri?: string;
  location?: { latitude?: number; longitude?: number };
};

function dateLabel(value: any) {
  if (!value || !value.year) return undefined;
  return [value.year, String(value.month || 1).padStart(2, "0"), String(value.day || 1).padStart(2, "0")].join("-");
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const apiKey = process.env.GOOGLE_MAPS_PLATFORM_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Google Maps is not connected yet. Add GOOGLE_MAPS_PLATFORM_API_KEY to your Vercel environment variables, then redeploy." }, { status: 503 });

  try {
    const body = await request.json();
    const company = String(body?.company || "").trim().slice(0, 180);
    const address = String(body?.address || "").trim().slice(0, 500);
    if (!company || !address) return NextResponse.json({ error: "Enter both a business name and full site address." }, { status: 400 });

    const placesResponse = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.nationalPhoneNumber,places.websiteUri,places.businessStatus"
      },
      body: JSON.stringify({ textQuery: company + ", " + address, languageCode: "en", regionCode: "IN", maxResultCount: 3 }),
      cache: "no-store"
    });
    const placesBody = await placesResponse.json();
    if (!placesResponse.ok) {
      const message = placesBody?.error?.message || "Google Places could not verify this business.";
      return NextResponse.json({ error: message }, { status: 502 });
    }
    const places: Place[] = Array.isArray(placesBody.places) ? placesBody.places : [];
    const place = places[0];
    if (!place?.location?.latitude || !place?.location?.longitude) {
      return NextResponse.json({ error: "Google Places could not find a precise building location. Try a more complete address or include a Google Maps place link's address." }, { status: 404 });
    }

    const params = new URLSearchParams({
      "location.latitude": String(place.location.latitude),
      "location.longitude": String(place.location.longitude),
      requiredQuality: "BASE",
      additionalInsights: "DETECTED_ARRAYS",
      key: apiKey
    });
    const solarResponse = await fetch("https://solar.googleapis.com/v1/buildingInsights:findClosest?" + params.toString(), { cache: "no-store" });
    const solarBody = await solarResponse.json();
    if (!solarResponse.ok) {
      const notFound = solarResponse.status === 404;
      return NextResponse.json({
        business: {
          name: place.displayName?.text,
          address: place.formattedAddress,
          phone: place.nationalPhoneNumber,
          website: place.websiteUri,
          location: place.location,
          placeId: place.id
        },
        solar: { status: notFound ? "ROOFTOP_DATA_UNAVAILABLE" : "SOLAR_API_ERROR" },
        warnings: [notFound ? "Google Places found the business, but Solar API has no supported building imagery for this exact location." : (solarBody?.error?.message || "Solar API could not return rooftop insights. Check that Solar API is enabled and billing is active.")],
        candidates: places.slice(0, 3).map(item => ({ name: item.displayName?.text, address: item.formattedAddress, placeId: item.id }))
      });
    }

    const detected = solarBody.detectedArrays || {};
    const status = String(detected.detectionStatus || "DETECTION_STATUS_UNSPECIFIED");
    const warnings: string[] = [];
    if (places.length > 1) warnings.push("Google returned multiple possible business matches. Confirm the selected map location before updating your CRM.");
    if (status === "DETECTION_STATUS_ARRAYS_NOT_DETECTED") warnings.push("No existing solar array was detected in the available imagery. This does not prove the roof has no solar panels today.");
    if (status !== "DETECTION_STATUS_ARRAYS_DETECTED" && status !== "DETECTION_STATUS_ARRAYS_NOT_DETECTED") warnings.push("Solar-array detection is inconclusive for this building.");
    if (solarBody.imageryDate) warnings.push("Building imagery and detected-array imagery can have different capture dates.");
    return NextResponse.json({
      business: {
        name: place.displayName?.text,
        address: place.formattedAddress,
        phone: place.nationalPhoneNumber,
        website: place.websiteUri,
        location: place.location,
        placeId: place.id
      },
      solar: {
        status,
        captureDate: dateLabel(detected.latestCaptureDate),
        imageryDate: dateLabel(solarBody.imageryDate),
        imageryQuality: solarBody.imageryQuality,
        arrayCount: Array.isArray(detected.arrays) ? detected.arrays.length : status === "DETECTION_STATUS_ARRAYS_DETECTED" ? 0 : undefined,
        roofAreaM2: solarBody.solarPotential?.wholeRoofStats?.areaMeters2,
        maxPotentialPanels: solarBody.solarPotential?.maxArrayPanelsCount,
        buildingName: solarBody.name
      },
      warnings,
      candidates: places.slice(0, 3).map(item => ({ name: item.displayName?.text, address: item.formattedAddress, placeId: item.id }))
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rooftop research failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
