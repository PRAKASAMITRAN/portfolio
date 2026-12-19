import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  defaultPortfolioData,
  type PortfolioData,
} from '@/lib/portfolio-types';

const CONTENT_FILE_PATH = path.join(
  process.cwd(),
  'data',
  'portfolio-content.json'
);
const UPSTASH_KEY = 'portfolio:content:v1';

function getUpstashConfig() {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL
  )?.trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN
  )?.trim();
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

function normalizePortfolioData(
  parsed: Partial<PortfolioData>
): PortfolioData {
  return {
    profile: {
      ...defaultPortfolioData.profile,
      ...(parsed.profile ?? {}),
    },
    bannerHighlights:
      Array.isArray(parsed.bannerHighlights) &&
      parsed.bannerHighlights.length > 0
        ? parsed.bannerHighlights
        : defaultPortfolioData.bannerHighlights,
    experience: Array.isArray(parsed.experience)
      ? parsed.experience
      : defaultPortfolioData.experience,
    education: Array.isArray(parsed.education)
      ? parsed.education
      : defaultPortfolioData.education,
    skillGroups: Array.isArray(parsed.skillGroups)
      ? parsed.skillGroups
      : defaultPortfolioData.skillGroups,
    achievements: Array.isArray(parsed.achievements)
      ? parsed.achievements
      : defaultPortfolioData.achievements,
    certifications: Array.isArray(parsed.certifications)
      ? parsed.certifications
      : defaultPortfolioData.certifications,
    projects: Array.isArray(parsed.projects)
      ? parsed.projects
      : defaultPortfolioData.projects,
  };
}

export async function readPortfolioData(): Promise<PortfolioData> {
  const upstash = getUpstashConfig();
  if (upstash) {
    try {
      const res = await fetch(`${upstash.url}/get/${UPSTASH_KEY}`, {
        headers: { Authorization: `Bearer ${upstash.token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string | null };
        if (json.result) {
          let parsed: unknown = JSON.parse(json.result);
          if (typeof parsed === 'string') {
            parsed = JSON.parse(parsed);
          }
          if (parsed && typeof parsed === 'object') {
            return normalizePortfolioData(parsed as Partial<PortfolioData>);
          }
        }
      }
    } catch {
      // Fall back to local JSON file
    }
  }

  try {
    const raw = await readFile(CONTENT_FILE_PATH, 'utf8');
    return normalizePortfolioData(JSON.parse(raw) as Partial<PortfolioData>);
  } catch {
    return defaultPortfolioData;
  }
}

export async function writePortfolioData(
  data: PortfolioData
): Promise<PortfolioData> {
  const formatted = JSON.stringify(data, null, 2) + '\n';
  const upstash = getUpstashConfig();
  if (upstash) {
    const res = await fetch(upstash.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upstash.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['SET', UPSTASH_KEY, formatted]),
    });
    if (!res.ok) {
      throw new Error('Failed to save portfolio data to Upstash Redis');
    }
    return data;
  }

  await writeFile(CONTENT_FILE_PATH, formatted, 'utf8');
  return data;
}
