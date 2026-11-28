import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Control from './Control';

const lobby = {
    phase: 'lobby',
    cluePoints: null,
    players: 0,
    playerNames: [],
    guesses: 0,
    solved: null,
    solvedName: null,
    steps: 0,
    firstClueCount: null,
};

describe('Control', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('says so when the reset fails', async () => {
        vi.stubGlobal('confirm', () => true);
        vi.stubGlobal(
            'fetch',
            vi.fn(async (path: string) =>
                path === '/api/admin/reset'
                    ? new Response('{}', { status: 500 })
                    : new Response(JSON.stringify(lobby)),
            ),
        );
        render(<Control />);
        await userEvent.click(
            await screen.findByRole('button', { name: 'Nollaa kaikki' }),
        );
        expect(
            await screen.findByText('Nollaus ei onnistunut. Yritä uudelleen.'),
        ).toBeInTheDocument();
    });
});
