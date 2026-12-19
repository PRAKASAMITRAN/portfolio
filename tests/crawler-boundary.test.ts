import { describe, it, expect } from 'vitest';
import {
  isSameDomain,
  normalizeUrl,
  resolveUrl,
  extractHostname,
  isBloatwareLink,
} from '../lib/crawler/url-utils';

describe('Crawler Boundary & Domain Confinement Rules', () => {
  it('confines crawling strictly to the same hostname', () => {
    const base = 'https://university.edu/notices';
    const candidateSame = 'https://university.edu/notices/internship-2027';
    const candidateSub = 'https://engineering.university.edu/apply';
    const candidateExternal = 'https://google.com/search';
    const candidateUnrelated = 'https://otheruniversity.edu/notice';

    expect(isSameDomain(candidateSame, base)).toBe(true);
    expect(isSameDomain(candidateSub, base)).toBe(true);
    expect(isSameDomain(candidateExternal, base)).toBe(false);
    expect(isSameDomain(candidateUnrelated, base)).toBe(false);
  });

  it('resolves relative URLs safely and discards unsafe protocols', () => {
    const base = 'https://careers.example.com/portal/index.html';

    expect(resolveUrl('job-123.html', base)).toBe('https://careers.example.com/portal/job-123.html');
    expect(resolveUrl('/about', base)).toBe('https://careers.example.com/about');
    expect(resolveUrl('javascript:alert(1)', base)).toBeNull();
    expect(resolveUrl('mailto:hr@example.com', base)).toBeNull();
    expect(resolveUrl('#section-2', base)).toBeNull();
  });

  it('normalizes URLs by stripping tracking parameters and fragments', () => {
    const dirty = 'https://example.com/notice?utm_source=twitter&utm_medium=social&id=42#details';
    const cleaned = normalizeUrl(dirty);
    expect(cleaned).toBe('https://example.com/notice?id=42');
  });

  it('extracts hostnames reliably', () => {
    expect(extractHostname('https://sub.portal.domain.com:8080/path')).toBe('sub.portal.domain.com');
  });

  it('filters out ad trackers, static asset files, and social share links', () => {
    expect(isBloatwareLink('https://example.com/banner.jpg')).toBe(true);
    expect(isBloatwareLink('https://example.com/style.css')).toBe(true);
    expect(isBloatwareLink('https://example.com/bundle.js')).toBe(true);
    expect(isBloatwareLink('https://example.com/notice?share=twitter')).toBe(true);
    expect(isBloatwareLink('https://example.com/wp-login.php')).toBe(true);
    expect(isBloatwareLink('https://example.com/careers/internship-2027')).toBe(false);
  });
});
