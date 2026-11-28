import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Results from './Results';

const players = Array.from({ length: 7 }, (_, i) => ({
    playerId: `p${i}`,
    username: `PELAAJA${i}`,
    points: 10 - i,
    guesses: 1,
}));
const name = players.map((p) => ({ ...p, time: null, solveMs: null }));
const results = {
    second: name,
    first: name,
    combined: players.map((p) => ({ ...p, solveMs: 0 })),
    winners: { second: [], first: [], combined: [] },
};

describe('Results', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('shows the top 5 per category until expanded', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => new Response(JSON.stringify(results))),
        );
        render(<Results />);
        const headings = await screen.findAllByRole('heading', { level: 2 });
        const titles = headings.map((h) => h.textContent);
        expect(titles.slice(3)).toEqual([
            'Yhteispisteet',
            'Ensimmäinen nimi',
            'Toinen nimi',
        ]);

        const combined = headings[3].closest('section')!;
        expect(within(combined).getAllByRole('row')).toHaveLength(6);
        await userEvent.click(
            within(combined).getByRole('button', { name: 'Näytä kaikki (7)' }),
        );
        expect(within(combined).getAllByRole('row')).toHaveLength(8);
        await userEvent.click(
            within(combined).getByRole('button', { name: 'Näytä vähemmän' }),
        );
        expect(within(combined).getAllByRole('row')).toHaveLength(6);
    });
});
