import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { config, proxy } from '@/proxy';

vi.mock('next-auth/jwt', () => ({
    getToken: vi.fn(),
}));

const mockedGetToken = vi.mocked(getToken);

describe('proxy', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('matches all non-public paths', () => {
        expect(config.matcher).toEqual([
            '/((?!api|monitoring|_next/static|_next/image|favicon\\.ico|icon|manifest\\.|logo|assets|\\.well-known|sw\\.js).*)',
        ]);
    });

    it('redirects unauthenticated requests to login', async () => {
        mockedGetToken.mockResolvedValue(null);

        const request = new NextRequest('https://multivrss.test/u/testuser');
        const response = await proxy(request);

        expect(mockedGetToken).toHaveBeenCalledWith({ req: request });
        expect(response.status).toBe(307);
        expect(response.headers.get('location')).toBe('https://multivrss.test/login?callbackUrl=%2Fu%2Ftestuser');
    });

    it('preserves the query string of the original destination in callbackUrl', async () => {
        mockedGetToken.mockResolvedValue(null);

        const request = new NextRequest('https://multivrss.test/u/add?feedUrl=https%3A%2F%2Ffs.blog%2Ffeed%2F');
        const response = await proxy(request);

        expect(response.headers.get('location')).toBe(
            'https://multivrss.test/login?callbackUrl=%2Fu%2Fadd%3FfeedUrl%3Dhttps%253A%252F%252Ffs.blog%252Ffeed%252F',
        );
    });

    it('allows authenticated requests to continue', async () => {
        mockedGetToken.mockResolvedValue({ sub: 'user_1' });

        const request = new NextRequest('https://multivrss.test/u/testuser/search?q=rss');
        const response = await proxy(request);

        expect(mockedGetToken).toHaveBeenCalledWith({ req: request });
        expect(response.status).toBe(200);
    });

    it('does not guard top-level paths that merely start with "u"', async () => {
        mockedGetToken.mockResolvedValue(null);

        const request = new NextRequest('https://multivrss.test/u4gfnq2m?o=1&p=2');
        const response = await proxy(request);

        expect(mockedGetToken).not.toHaveBeenCalled();
        expect(response.status).toBe(200);
    });

    it('guards the bare /u path', async () => {
        mockedGetToken.mockResolvedValue(null);

        const response = await proxy(new NextRequest('https://multivrss.test/u'));

        expect(response.status).toBe(307);
    });

    it('rejects a multipart POST without a boundary before it reaches the renderer', async () => {
        const request = new NextRequest('https://multivrss.test/RSC/e0bknisa509hk4s.txt', {
            method: 'POST',
            headers: { 'content-type': 'multipart/form-data' },
            body: 'garbage',
        });
        const response = await proxy(request);

        expect(response.status).toBe(400);
        expect(mockedGetToken).not.toHaveBeenCalled();
    });

    it('lets a well-formed multipart POST through', async () => {
        const form = new FormData();
        form.set('field', 'value');
        const request = new NextRequest('https://multivrss.test/login', { method: 'POST', body: form });

        expect(request.headers.get('content-type')).toMatch(/boundary=/);
        const response = await proxy(request);

        expect(response.status).toBe(200);
    });

    it('accepts a quoted boundary', async () => {
        const request = new NextRequest('https://multivrss.test/login', {
            method: 'POST',
            headers: { 'content-type': 'multipart/form-data; boundary="abc123"' },
            body: '--abc123--',
        });
        const response = await proxy(request);

        expect(response.status).toBe(200);
    });

    it('allows non-u routes without authentication', async () => {
        const request = new NextRequest('https://multivrss.test/login');
        const response = await proxy(request);

        expect(mockedGetToken).not.toHaveBeenCalled();
        expect(response.status).toBe(200);
    });
});
