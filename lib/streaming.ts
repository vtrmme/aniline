export type ServerKind = "native" | "youtube" | "embed" | "hls"

export type StreamLang = "sub" | "dub"

export interface StreamServer {
  id: string
  name: string
  kind: ServerKind
  getEmbedUrl?: (anilistId: number, episode: number, lang: StreamLang) => string
}

export interface EmbedProvider {
  id: string
  name: string
  getEmbedUrl: (anilistId: number, episode: number, lang: StreamLang) => string
}

export interface SubtitleTrack {
  src: string
  label: string
  lang: string
  default?: boolean
}

export interface EpisodeServersResponse {
  ok: boolean
  servers: StreamServer[]
  hlsUrl?: string | null
  hlsUrls?: Record<string, string>
  subtitles?: SubtitleTrack[]
  error?: string
}

const EMBED_PROVIDERS: EmbedProvider[] = [
  {
    id: "animeembed",
    name: "AnimeEmbed",
    getEmbedUrl: (anilistId, episode, lang) =>
      `https://animeembed.com/embed/ani/${anilistId}/${episode}?track=${lang}`,
  },
  {
    id: "anixo",
    name: "AniXo",
    getEmbedUrl: (anilistId, episode, lang) =>
      `https://anixo.buzz/embed/ani/${anilistId}/${episode}/${lang}?server=2`,
  },
]

function getEnabledProviderIds(): string[] {
  const raw = process.env.NEXT_PUBLIC_STREAM_PROVIDERS
  if (!raw || !raw.trim()) {
    return EMBED_PROVIDERS.map((p) => p.id)
  }
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 0)
}

export function getEmbedProviders(): EmbedProvider[] {
  const enabled = getEnabledProviderIds()
  return EMBED_PROVIDERS.filter((p) => enabled.includes(p.id))
}

export interface BuildServersParams {
  anilistId: number | null
  hasNativeVideo: boolean
  hasYoutube: boolean
}

export function buildServers(params: BuildServersParams): StreamServer[] {
  const servers: StreamServer[] = []

  if (params.hasNativeVideo) {
    servers.push({ id: "supabase", name: "AniLine", kind: "native" })
  }

  if (params.anilistId !== null) {
    for (const provider of getEmbedProviders()) {
      servers.push({
        id: provider.id,
        name: provider.name,
        kind: "embed",
        getEmbedUrl: provider.getEmbedUrl,
      })
    }
  }

  if (params.hasYoutube) {
    servers.push({ id: "youtube", name: "YouTube", kind: "youtube" })
  }

  return servers
}

export function getEmbedUrlFor(
  server: StreamServer,
  anilistId: number,
  episode: number,
  lang: StreamLang
): string | null {
  if (server.kind !== "embed" || !server.getEmbedUrl) return null
  return server.getEmbedUrl(anilistId, episode, lang)
}

export function getEmbedUrlById(
  serverId: string,
  anilistId: number,
  episode: number,
  lang: StreamLang
): string | null {
  const provider = getEmbedProviders().find((p) => p.id === serverId)
  return provider ? provider.getEmbedUrl(anilistId, episode, lang) : null
}

const SERVER_STORAGE_PREFIX = "aniline-server:"
const AUDIO_LANG_KEY = "aniline-audio-lang"

export function loadStoredAudioLang(): StreamLang | null {
  if (typeof window === "undefined") return null
  try {
    const v = window.localStorage.getItem(AUDIO_LANG_KEY)
    return v === "dub" || v === "sub" ? v : null
  } catch {
    return null
  }
}

export function storeAudioLang(lang: StreamLang): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(AUDIO_LANG_KEY, lang)
  } catch {
    // localStorage no disponible: se ignora
  }
}

export function loadStoredServer(key: string): string | null {
  if (typeof window === "undefined") return null
  try {
    return window.localStorage.getItem(SERVER_STORAGE_PREFIX + key)
  } catch {
    return null
  }
}

export function storeServer(key: string, serverId: string): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(SERVER_STORAGE_PREFIX + key, serverId)
  } catch {
    // localStorage no disponible: se ignora
  }
}