import { describe, it, expect } from 'vitest';
import {
    cleanExcerpt,
    selectPicks,
    truncateExcerpt,
    seededHash,
    type PickCandidate,
} from '@/lib/daily-picks-select';

const NOW = new Date('2026-12-12T05:00:00Z');
const HOUR = 60 * 60 * 1000;

function candidate(overrides: Partial<PickCandidate> & { urlKey: string }): PickCandidate {
    return {
        title: `Title ${overrides.urlKey}`,
        link: `https://${overrides.urlKey}`,
        excerpt: '',
        pubDate: new Date(NOW.getTime() - 2 * HOUR),
        sourceName: 'Source',
        feedUrl: 'https://source.example/feed',
        category: 'NEWS',
        lang: 'en',
        ...overrides,
    };
}

const base = {
    now: NOW,
    recentUrlKeys: new Set<string>(),
    seed: '2026-12-12',
    categoryOrder: ['NEWS', 'TECH'],
};

describe('selectPicks', () => {
    it('takes at most one article per source, the freshest', () => {
        const picks = selectPicks([
            candidate({ urlKey: 'a.example/old', pubDate: new Date(NOW.getTime() - 10 * HOUR) }),
            candidate({ urlKey: 'a.example/new', pubDate: new Date(NOW.getTime() - 1 * HOUR) }),
        ], base);
        expect(picks.map((p) => p.urlKey)).toEqual(['a.example/new']);
    });

    it('caps each category', () => {
        const many = Array.from({ length: 6 }, (_, i) =>
            candidate({ urlKey: `s${i}.example/x`, feedUrl: `https://s${i}.example/feed` }));
        expect(selectPicks(many, base)).toHaveLength(3);
        expect(selectPicks(many, { ...base, perCategory: 5 })).toHaveLength(5);
    });

    it('follows the category order', () => {
        const picks = selectPicks([
            candidate({ urlKey: 't.example/1', category: 'TECH', feedUrl: 'https://t.example/feed' }),
            candidate({ urlKey: 'n.example/1', category: 'NEWS', feedUrl: 'https://n.example/feed' }),
        ], base);
        expect(picks.map((p) => p.category)).toEqual(['NEWS', 'TECH']);
    });

    it('skips articles picked in recent editions', () => {
        const picks = selectPicks([candidate({ urlKey: 'a.example/seen' })], {
            ...base,
            recentUrlKeys: new Set(['a.example/seen']),
        });
        expect(picks).toEqual([]);
    });

    it('prefers the 36h window and falls back to 72h only when a category has nothing fresh', () => {
        const old = candidate({ urlKey: 'old.example/1', feedUrl: 'https://old.example/feed', pubDate: new Date(NOW.getTime() - 50 * HOUR) });
        const fresh = candidate({ urlKey: 'fresh.example/1', feedUrl: 'https://fresh.example/feed' });
        expect(selectPicks([old, fresh], base).map((p) => p.urlKey)).toEqual(['fresh.example/1']);
        expect(selectPicks([old], base).map((p) => p.urlKey)).toEqual(['old.example/1']);
    });

    it('drops undated, too old, future-dated and untitled articles', () => {
        const picks = selectPicks([
            candidate({ urlKey: 'a.example/1', feedUrl: 'https://a.example/feed', pubDate: null }),
            candidate({ urlKey: 'b.example/1', feedUrl: 'https://b.example/feed', pubDate: new Date(NOW.getTime() - 80 * HOUR) }),
            candidate({ urlKey: 'c.example/1', feedUrl: 'https://c.example/feed', pubDate: new Date(NOW.getTime() + 5 * HOUR) }),
            candidate({ urlKey: 'd.example/1', feedUrl: 'https://d.example/feed', title: '   ' }),
        ], base);
        expect(picks).toEqual([]);
    });

    it('is deterministic for a seed and varies across seeds', () => {
        const many = Array.from({ length: 12 }, (_, i) =>
            candidate({ urlKey: `s${i}.example/x`, feedUrl: `https://s${i}.example/feed` }));
        const first = selectPicks(many, base).map((p) => p.urlKey);
        expect(selectPicks([...many].reverse(), base).map((p) => p.urlKey)).toEqual(first);
        const seeds = ['2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16'];
        const others = seeds.map((seed) => selectPicks(many, { ...base, seed }).map((p) => p.urlKey).join());
        expect(others.some((o) => o !== first.join())).toBe(true);
    });

    it('never picks the same article twice across sources', () => {
        const picks = selectPicks([
            candidate({ urlKey: 'same.example/x', feedUrl: 'https://a.example/feed' }),
            candidate({ urlKey: 'same.example/x', feedUrl: 'https://b.example/feed' }),
        ], base);
        expect(picks).toHaveLength(1);
    });
});

describe('truncateExcerpt', () => {
    it('leaves short text alone and collapses whitespace', () => {
        expect(truncateExcerpt('  hello \n world ')).toBe('hello world');
    });

    it('cuts long text at a word boundary with an ellipsis', () => {
        const out = truncateExcerpt('word '.repeat(100), 50);
        expect(out.length).toBeLessThanOrEqual(50);
        expect(out.endsWith('word…')).toBe(true);
    });
});

describe('seededHash', () => {
    it('is stable', () => {
        expect(seededHash('abc')).toBe(seededHash('abc'));
        expect(seededHash('abc')).not.toBe(seededHash('abd'));
    });
});

describe('cleanExcerpt', () => {
    it('drops a repeated title and a byline block ending in a date', () => {
        const raw = 'La retorica dell’IA\n\nEnrico Manera\nAnita Romanello\nMar, 15/12/2026 - 03:10\n\n   \nLa disponibilità dell’IA sta producendo una riflessione.';
        expect(cleanExcerpt(raw, 'La retorica dell’IA')).toBe('La disponibilità dell’IA sta producendo una riflessione.');
    });

    it('drops a repeated title from a single-line summary', () => {
        expect(cleanExcerpt('Big News Today the council voted.', 'Big News')).toBe('Today the council voted.');
    });

    it('leaves ordinary summaries alone', () => {
        const raw = 'The actress is giving an explosive performance.\nIt runs until March.';
        expect(cleanExcerpt(raw, 'Rosamund Pike')).toBe('The actress is giving an explosive performance. It runs until March.');
    });

    it('keeps a date that sits inside the text', () => {
        const raw = 'On 15/12/2026 the museum reopened its doors after a long restoration that lasted three years and cost a fortune.';
        expect(cleanExcerpt(raw, 'Museum')).toBe(raw);
    });

    it('drops the WordPress "appeared first on" footer', () => {
        expect(cleanExcerpt('The post 2027 Is Our Last Chance appeared first on NOEMA.', '2027 Is Our Last Chance')).toBe('');
        expect(cleanExcerpt('A real summary. The post Title appeared first on Site.', 'Title')).toBe('A real summary.');
    });

    it('keeps a summary that is only the title', () => {
        expect(cleanExcerpt('Saturday Morning Breakfast Cereal', 'Saturday Morning Breakfast Cereal')).toBe('Saturday Morning Breakfast Cereal');
    });
});
