import { describe, it, expect, vi } from 'vitest';
import Parser from 'rss-parser';

vi.mock('@/lib/prisma', () => ({ prisma: {} }));

import { truncateFeedXml } from '@/lib/rss';

const parser = new Parser();

describe('truncateFeedXml', () => {
    it('keeps the complete RSS items and closes the document', async () => {
        const partial =
            '<?xml version="1.0"?><rss version="2.0"><channel><title>Pod</title>' +
            '<item><title>Newest</title><link>https://pod.example/3</link></item>' +
            '<item><title>Older</title><link>https://pod.example/2</link></item>' +
            '<item><title>Cut in the mid';
        const cut = truncateFeedXml(partial);
        expect(cut).not.toBeNull();
        const feed = await parser.parseString(cut!);
        expect(feed.title).toBe('Pod');
        expect(feed.items.map((i) => i.title)).toEqual(['Newest', 'Older']);
    });

    it('handles Atom entries', async () => {
        const partial =
            '<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><title>Blog</title>' +
            '<entry><title>One</title><link href="https://blog.example/1"/></entry>' +
            '<entry><title>Tw';
        const feed = await parser.parseString(truncateFeedXml(partial)!);
        expect(feed.items.map((i) => i.title)).toEqual(['One']);
    });

    it('closes RSS 1.0 (RDF) documents at the root', () => {
        const partial =
            '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><channel></channel>' +
            '<item><title>A</title></item><item>';
        expect(truncateFeedXml(partial)).toMatch(/<\/item><\/rdf:RDF>$/);
    });

    it('returns null when no item is complete', () => {
        expect(truncateFeedXml('<rss><channel><title>Huge header')).toBeNull();
    });
});
