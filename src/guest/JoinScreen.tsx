import { useState } from 'react';
import { post } from '../api';
import { USERNAME_MAX } from '../../shared/game';

export default function JoinScreen({
    onJoined,
}: {
    onJoined: (username: string) => void;
}) {
    const [name, setName] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!name.trim() || busy) return;
        setBusy(true);
        setError(null);
        try {
            const { status, body } = await post<{ username: string }>(
                '/api/join',
                { username: name },
            );
            if (status === 200) return onJoined(body.username);
            setError(
                status === 409
                    ? 'Nimi on jo käytössä – valitse toinen.'
                    : status === 400
                      ? `Nimimerkki voi olla enintään ${USERNAME_MAX} merkkiä.`
                      : 'Jokin meni pieleen. Yritä uudelleen.',
            );
        } catch {
            setError('Ei yhteyttä. Yritä uudelleen.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <form onSubmit={submit} className="flex flex-col gap-4">
                <h1 className="text-center font-display text-3xl font-bold text-accent">
                    <label htmlFor="username">Valitse oma nimimerkkisi</label>
                </h1>
                <input
                    id="username"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={USERNAME_MAX}
                    autoComplete="nickname"
                    autoCapitalize="words"
                    enterKeyHint="go"
                    className="rounded-2xl border-2 border-hairline bg-sheet px-4 py-4 text-center text-2xl text-ink focus:border-accent focus:outline-none"
                />
                <button
                    type="submit"
                    disabled={busy || !name.trim()}
                    className="rounded-2xl bg-accent px-4 py-4 text-xl font-bold text-on-accent disabled:opacity-50"
                >
                    Liity
                </button>
                {error && (
                    <p role="alert" className="text-center text-danger">
                        {error}
                    </p>
                )}
            </form>
            <div className="flex flex-col gap-4 rounded-2xl bg-surface px-5 py-4 text-ink-2">
                <section aria-labelledby="rules-heading">
                    <h2 id="rules-heading" className="font-bold text-ink">
                        Näin voitat
                    </h2>
                    <ol className="mt-1 list-decimal space-y-1 pl-5">
                        <li>Eniten pisteitä</li>
                        <li>
                            Tasatilanteessa vähiten arvauksia oikeaan
                            vastaukseen mennessä
                        </li>
                        <li>Jos vielä tasan, nopein</li>
                    </ol>
                </section>
                <section aria-labelledby="notes-heading">
                    <h2 id="notes-heading" className="font-bold text-ink">
                        Hyvä tietää
                    </h2>
                    <ul className="mt-1 list-disc space-y-1 pl-5">
                        <li>Arvauksia saa tehdä rajattomasti</li>
                        <li>Et näe, oletko jo arvannut oikein</li>
                    </ul>
                </section>
            </div>
        </div>
    );
}
