export type GeocodeRequest = {
  venue?: string;
  city: string;
  state: string;
  country?: string;
};

export type GeocodeResult = {
  latitude: number;
  longitude: number;
  formattedAddress: string;
  placeId: string | null;
  country: string;
  source: string;
};

export interface GeocodeProvider {
  id: string;
  geocode(req: GeocodeRequest): Promise<GeocodeResult | null>;
}
