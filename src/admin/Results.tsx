import { useEffect, useState } from 'react';
import { api } from '../api';
import type { CombinedScore, NameScore, Results } from '../../shared/scoring';

const clock = new Intl.DateTimeFormat('fi-FI', {
    timeZone: 'Europe/Helsinki',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
});

const seconds = (ms: number | null) =>
    ms === null ? '–' : `${(ms / 1000).toFixed(1)} s`;

function WinnerCard({
    title,
    winners,
}: {
    title: string;
    winners: (NameScore | CombinedScore)[];
}) {
    return (
        <section className="rounded-2xl bg-gold-soft p-4 text-center">
            <h2 className="text-sm font-semibold tracking-wide text-ink-2 uppercase">
                {title}
            </h2>
            {winners.length === 0 ? (
                <p className="mt-2 text-ink-3">Ei voittajaa</p>
            ) : (
                <>
                    <p className="mt-1 font-display text-2xl font-bold text-accent">
                        🏆 {winners.map((w) => w.username).join(' & ')}
                    </p>
                    <p className="text-ink-2">
                        {winners[0].points} p · {winners[0].guesses} arvausta
                        {winners.length > 1 && ' · tasapeli'}
                    </p>
                </>
            )}
        </section>
    );
}

const TOP = 5;

interface Row {
    playerId: string;
    username: string;
    points: number;
    guesses: number;
}

function RankTable<T extends Row>({
    title,
    rows,
    timeHeader,
    time,
}: {
    title: string;
    rows: T[];
    timeHeader: string;
    time: (row: T) => string;
}) {
    const [expanded, setExpanded] = useState(false);
    const shown = expanded ? rows : rows.slice(0, TOP);
    return (
        <section>
            <h2 className="mb-2 font-display text-xl font-bold text-accent">
                {title}
            </h2>
            <table className="w-full table-fixed text-left text-sm">
                <thead className="text-ink-3">
                    <tr>
                        <th className="w-7 py-1">#</th>
                        <th className="truncate">Nimimerkki</th>
                        <th className="w-14 text-right">Pisteet</th>
                        <th className="w-20 text-right">Arvauksia</th>
                        <th className="w-24 text-right">{timeHeader}</th>
                    </tr>
                </thead>
                <tbody>
                    {shown.map((row, i) => (
                        <tr
                            key={row.playerId}
                            className="border-t border-hairline"
                        >
                            <td className="py-1">{i + 1}</td>
                            <td className="py-1 break-words">{row.username}</td>
                            <td className="text-right font-bold">
                                {row.points}
                            </td>
                            <td className="text-right">{row.guesses}</td>
                            <td className="text-right tabular-nums">
                                {time(row)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {rows.length > TOP && (
                <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((e) => !e)}
                    className="mt-2 min-h-11 text-sm font-semibold text-accent underline"
                >
                    {expanded
                        ? 'Näytä vähemmän'
                        : `Näytä kaikki (${rows.length})`}
                </button>
            )}
        </section>
    );
}

const nameTime = (row: NameScore) =>
    row.time ? clock.format(new Date(row.time)) : '–';
const combinedTime = (row: CombinedScore) => seconds(row.solveMs || null);

export default function ResultsPage() {
    const [results, setResults] = useState<Results | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        const load = () =>
            api<Results>('/api/admin/results')
                .then(({ status, body }) => {
                    if (status === 200) {
                        setResults(body);
                        setError(false);
                    } else setError(true);
                })
                .catch(() => setError(true));
        void load();
        const poll = setInterval(() => void load(), 10_000);
        return () => clearInterval(poll);
    }, []);

    if (!results) {
        return (
            <p className="p-6 text-ink-3">
                {error ? 'Tulosten haku epäonnistui.' : 'Ladataan…'}
            </p>
        );
    }

    return (
        <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6">
            <div className="grid gap-3 sm:grid-cols-3">
                <WinnerCard
                    title="Yhteispisteet"
                    winners={results.winners.combined}
                />
                <WinnerCard
                    title="Ensimmäinen nimi"
                    winners={results.winners.first}
                />
                <WinnerCard
                    title="Toinen nimi"
                    winners={results.winners.second}
                />
            </div>

            <RankTable
                title="Yhteispisteet"
                rows={results.combined}
                timeHeader="Ratkaisuaika"
                time={combinedTime}
            />
            <RankTable
                title="Ensimmäinen nimi"
                rows={results.first}
                timeHeader="Aika"
                time={nameTime}
            />
            <RankTable
                title="Toinen nimi"
                rows={results.second}
                timeHeader="Aika"
                time={nameTime}
            />
            <p className="text-sm text-ink-3">
                Järjestys: pisteet, sitten vähemmän arvauksia, sitten aiempi
                oikea arvaus (yhteispisteissä ratkaisuaikojen summa).
            </p>
        </main>
    );
}
