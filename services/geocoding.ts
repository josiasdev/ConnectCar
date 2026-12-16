// Geocoding gratuito e sem chave de API.
//
// Provider padrão: Nominatim (OpenStreetMap).
// Fallback: Photon (Komoot), usado apenas quando o Nominatim falha.
//
// Política de uso do Nominatim: no máximo 1 requisição por segundo e um
// User-Agent identificável. As telas aplicam debounce de 400 ms e só buscam
// a partir de 3 caracteres; ainda assim, mantenha o número de chamadas baixo.
// https://operations.osmfoundation.org/policies/nominatim/

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org';
const PHOTON_URL = 'https://photon.komoot.io';
const REQUEST_TIMEOUT_MS = 8000;
const USER_AGENT =
  'ConnectCar/1.0 (protótipo educacional; https://github.com/josiasdev/ConnectCar)';

export interface GeocodePlace {
  label: string;
  address: string;
  lat: number;
  lng: number;
}

export interface SearchPlacesOptions {
  limit?: number;
  /** Coordenada de referência para priorizar resultados próximos. */
  near?: { lat: number; lng: number };
}

export class GeocodingError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'GeocodingError';
    this.status = status;
  }
}

interface NominatimAddress {
  road?: string;
  pedestrian?: string;
  house_number?: string;
  neighbourhood?: string;
  suburb?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  state?: string;
  postcode?: string;
  country?: string;
}

interface NominatimPlace {
  lat: string;
  lon: string;
  display_name?: string;
  name?: string;
  address?: NominatimAddress;
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    name?: string;
    street?: string;
    housenumber?: string;
    district?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
  };
}

async function requestJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'Accept-Language': 'pt-BR,pt;q=0.9',
        'User-Agent': USER_AGENT,
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new GeocodingError(`Geocoding falhou (HTTP ${response.status})`, response.status);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof GeocodingError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new GeocodingError('Geocoding expirou (timeout)');
    }
    throw new GeocodingError('Não foi possível consultar o serviço de geocoding');
  } finally {
    clearTimeout(timeout);
  }
}

function formatNominatimLabel(place: NominatimPlace): string {
  const address = place.address ?? {};
  const street = address.road ?? address.pedestrian ?? place.name;
  const streetWithNumber = street
    ? [street, address.house_number].filter(Boolean).join(', ')
    : undefined;
  const city = address.city ?? address.town ?? address.village ?? address.municipality;
  const parts = [streetWithNumber, address.suburb ?? address.neighbourhood, city, address.state];

  const label = parts.filter(Boolean).join(' - ');
  return label || place.display_name || 'Endereço sem nome';
}

function normalizeNominatim(place: NominatimPlace): GeocodePlace | null {
  const lat = Number(place.lat);
  const lng = Number(place.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  return {
    label: formatNominatimLabel(place),
    address: place.display_name ?? formatNominatimLabel(place),
    lat,
    lng,
  };
}

function normalizePhoton(feature: PhotonFeature): GeocodePlace | null {
  const coordinates = feature.geometry?.coordinates;
  if (!coordinates || coordinates.length < 2) {
    return null;
  }

  const [lng, lat] = coordinates;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  const props = feature.properties ?? {};
  const street = [props.street, props.housenumber].filter(Boolean).join(', ');
  const parts = [props.name, street, props.district, props.city, props.state];
  const label = parts.filter(Boolean).join(' - ') || 'Endereço sem nome';
  const address = [
    props.name,
    street,
    props.district,
    props.city,
    props.state,
    props.postcode,
    props.country,
  ]
    .filter(Boolean)
    .join(', ');

  return { label, address: address || label, lat, lng };
}

async function searchNominatim(
  query: string,
  options: SearchPlacesOptions
): Promise<GeocodePlace[]> {
  const params = new URLSearchParams({
    format: 'jsonv2',
    q: query,
    limit: String(options.limit ?? 5),
    addressdetails: '1',
  });

  if (options.near) {
    // viewbox amplo em volta do usuário: prioriza resultados próximos sem restringir.
    const delta = 0.5;
    const left = options.near.lng - delta;
    const right = options.near.lng + delta;
    const top = options.near.lat + delta;
    const bottom = options.near.lat - delta;
    params.set('viewbox', `${left},${top},${right},${bottom}`);
  }

  const data = await requestJson<NominatimPlace[]>(`${NOMINATIM_URL}/search?${params.toString()}`);
  return data.map(normalizeNominatim).filter((place): place is GeocodePlace => place !== null);
}

async function searchPhoton(query: string, options: SearchPlacesOptions): Promise<GeocodePlace[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(options.limit ?? 5),
    lang: 'pt',
  });

  if (options.near) {
    params.set('lat', String(options.near.lat));
    params.set('lon', String(options.near.lng));
  }

  const data = await requestJson<{ features?: PhotonFeature[] }>(
    `${PHOTON_URL}/api/?${params.toString()}`
  );
  return (data.features ?? [])
    .map(normalizePhoton)
    .filter((place): place is GeocodePlace => place !== null);
}

/**
 * Busca endereços/lugares por texto (autocomplete ou endereço -> coordenadas).
 * Sem chave de API. Retorna uma lista vazia quando nada é encontrado.
 */
export async function searchPlaces(
  query: string,
  options: SearchPlacesOptions = {}
): Promise<GeocodePlace[]> {
  const trimmed = query.trim();
  if (trimmed.length < 3) {
    return [];
  }

  try {
    return await searchNominatim(trimmed, options);
  } catch (error) {
    // Fallback opcional: se o Nominatim falhar (429, rede, timeout), tenta o Photon.
    try {
      return await searchPhoton(trimmed, options);
    } catch {
      throw error instanceof GeocodingError
        ? error
        : new GeocodingError('Não foi possível buscar endereços');
    }
  }
}

async function reverseNominatim(lat: number, lng: number): Promise<GeocodePlace | null> {
  const params = new URLSearchParams({
    format: 'jsonv2',
    lat: String(lat),
    lon: String(lng),
    addressdetails: '1',
    zoom: '18',
  });

  const data = await requestJson<NominatimPlace & { error?: string }>(
    `${NOMINATIM_URL}/reverse?${params.toString()}`
  );

  if (data.error || !data.display_name) {
    return null;
  }

  return normalizeNominatim(data);
}

async function reversePhoton(lat: number, lng: number): Promise<GeocodePlace | null> {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lng), lang: 'pt' });
  const data = await requestJson<{ features?: PhotonFeature[] }>(
    `${PHOTON_URL}/reverse?${params.toString()}`
  );
  const feature = data.features?.[0];
  return feature ? normalizePhoton(feature) : null;
}

/**
 * Converte coordenadas em endereço aproximado (coordenadas -> endereço).
 * Retorna null quando o provider não encontra um endereço para o ponto.
 */
export async function reverseGeocode(lat: number, lng: number): Promise<GeocodePlace | null> {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new GeocodingError('Coordenadas inválidas');
  }

  try {
    return await reverseNominatim(lat, lng);
  } catch (error) {
    try {
      return await reversePhoton(lat, lng);
    } catch {
      throw error instanceof GeocodingError
        ? error
        : new GeocodingError('Não foi possível obter o endereço');
    }
  }
}
