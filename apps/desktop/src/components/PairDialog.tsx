import {
  Button,
  Dialog,
  Field,
  NyuScene,
  Segmented,
  StatusLine,
  TextInput,
} from '@uwusuite/design';
import { useEffect, useState } from 'react';
import { api, errorText, type QrPairing } from '../lib/api';
import { t, useLanguage } from '../lib/i18n';

type Mode = 'qr' | 'code' | 'address';
type Phase =
  { state: 'idle' } | { state: 'busy' } | { state: 'done' } | { state: 'error'; message: string };

/**
 * Pairing a phone for wireless debugging, the three ways Android offers: the
 * QR code (Android Studio's way), the six-digit pairing code, or an address
 * for phones that already listen (`adb tcpip`, or a paired phone's own port).
 */
export function PairDialog({ onClose }: { onClose: () => void }) {
  useLanguage();
  const [mode, setMode] = useState<Mode>('qr');
  const [qr, setQr] = useState<QrPairing | null>(null);
  const [phase, setPhase] = useState<Phase>({ state: 'idle' });
  const [address, setAddress] = useState('');
  const [code, setCode] = useState('');
  /** Bumped for a fresh QR code after one ran out. */
  const [attempt, setAttempt] = useState(0);

  // The QR code waits for its phone for as long as it is shown.
  useEffect(() => {
    if (mode !== 'qr') return;
    let stopped = false;
    const start = async () => {
      const next = await api.androidQr();
      if (stopped) return;
      setQr(next);
      setPhase({ state: 'busy' });
      try {
        await api.androidPairQr(next);
        if (!stopped) setPhase({ state: 'done' });
      } catch (error) {
        const message = errorText(error);
        if (stopped || message === 'cancelled') return;
        setPhase({
          state: 'error',
          message: message.includes('answered')
            ? t('Kein Handy hat den Code gescannt. Einfach noch einmal versuchen.')
            : message,
        });
      }
    };
    void start();
    return () => {
      stopped = true;
      void api.androidPairCancel();
    };
  }, [mode, attempt]);

  const pairWithCode = async () => {
    setPhase({ state: 'busy' });
    try {
      await api.androidPairCode(address, code);
      setPhase({ state: 'done' });
    } catch (error) {
      setPhase({ state: 'error', message: errorText(error) });
    }
  };

  const connect = async () => {
    setPhase({ state: 'busy' });
    try {
      await api.androidConnect(address);
      setPhase({ state: 'done' });
    } catch (error) {
      setPhase({ state: 'error', message: errorText(error) });
    }
  };

  const switchTo = (next: Mode) => {
    setMode(next);
    setPhase({ state: 'idle' });
  };

  const addressValid = /^[\w.:[\]-]+:\d{2,5}$/.test(address.trim());

  return (
    <Dialog
      open
      title={t('Handy koppeln')}
      onClose={onClose}
      width="md"
      padded
      footer={
        phase.state === 'done' ? (
          <Button variant="primary" onClick={onClose}>
            {t('Fertig')}
          </Button>
        ) : (
          <Button variant="secondary" onClick={onClose}>
            {t('Abbrechen')}
          </Button>
        )
      }
    >
      <div className="grid gap-4">
        <Segmented
          label={t('Art der Kopplung')}
          value={mode}
          onChange={switchTo}
          options={[
            { value: 'qr', label: t('QR-Code') },
            { value: 'code', label: t('Kopplungscode') },
            { value: 'address', label: t('Adresse') },
          ]}
          className="justify-self-start"
        />

        {phase.state === 'done' ? (
          <div className="grid justify-items-center gap-2 text-center">
            <NyuScene name="done" className="h-40 w-auto" />
            <p className="leading-reading">
              {mode === 'address'
                ? t('Verbunden! Das Handy steht jetzt in der Liste.')
                : t(
                    'Gekoppelt! Das Handy taucht gleich in der Liste auf – ab jetzt ganz ohne Code.',
                  )}
            </p>
          </div>
        ) : mode === 'qr' ? (
          <div className="grid grid-cols-[200px_1fr] items-center gap-[18px]">
            <div className="qr-frame" aria-label={t('QR-Code zum Koppeln')} role="img">
              {qr ? (
                // Our own SVG, drawn by Rust's qrcode crate from a random name
                // and password: nothing from outside ends up in here.
                <div dangerouslySetInnerHTML={{ __html: qr.svg }} />
              ) : (
                <NyuScene name="pair" className="h-full w-auto" />
              )}
            </div>
            <ol className="steps">
              <li>
                {t('Auf dem Handy: Entwickleroptionen → Kabelloses Debugging → einschalten.')}
              </li>
              <li>{t('„Gerät über QR-Code koppeln“ antippen.')}</li>
              <li>{t('Diesen Code scannen. Handy und Computer müssen im selben WLAN sein.')}</li>
            </ol>
            {phase.state === 'busy' && qr && (
              <div className="col-span-full">
                <StatusLine state="connecting">{t('Warte auf das Handy…')}</StatusLine>
              </div>
            )}
          </div>
        ) : mode === 'code' ? (
          <form
            className="grid justify-items-start gap-3.5"
            onSubmit={(event) => {
              event.preventDefault();
              if (addressValid && /^\d{6}$/.test(code.trim())) void pairWithCode();
            }}
          >
            <p className="leading-reading">
              {t(
                'Auf dem Handy unter „Kabelloses Debugging“ → „Gerät über Kopplungscode koppeln“: Dort stehen eine Adresse und sechs Ziffern.',
              )}
            </p>
            <div className="grid w-full grid-cols-[1fr_10rem] gap-3">
              <Field label={t('IP-Adresse und Port')}>
                {(id, describedBy) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="192.168.1.23:37215"
                    spellCheck={false}
                    autoComplete="off"
                  />
                )}
              </Field>
              <Field label={t('Kopplungscode')}>
                {(id, describedBy) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    inputMode="numeric"
                    autoComplete="off"
                    className="tabular-nums"
                  />
                )}
              </Field>
            </div>
            <Button
              variant="primary"
              type="submit"
              busy={phase.state === 'busy'}
              disabled={phase.state === 'busy' || !addressValid || code.length !== 6}
            >
              {phase.state === 'busy' ? t('Koppelt…') : t('Koppeln')}
            </Button>
          </form>
        ) : (
          <form
            className="grid justify-items-start gap-3.5"
            onSubmit={(event) => {
              event.preventDefault();
              if (addressValid) void connect();
            }}
          >
            <p className="leading-reading">
              {t(
                'Für Handys, die schon gekoppelt sind (die Adresse steht oben unter „Kabelloses Debugging“) oder mit adb tcpip lauschen.',
              )}
            </p>
            <Field label={t('IP-Adresse und Port')} className="w-full">
              {(id, describedBy) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="192.168.1.23:5555"
                  spellCheck={false}
                  autoComplete="off"
                />
              )}
            </Field>
            <Button
              variant="primary"
              type="submit"
              busy={phase.state === 'busy'}
              disabled={phase.state === 'busy' || !addressValid}
            >
              {phase.state === 'busy' ? t('Verbindet…') : t('Verbinden')}
            </Button>
          </form>
        )}

        {phase.state === 'error' && (
          <p className="text-danger-ink" role="alert">
            {phase.message}{' '}
            {mode === 'qr' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQr(null);
                  setAttempt((n) => n + 1);
                }}
              >
                {t('Neuen Code zeigen')}
              </Button>
            )}
          </p>
        )}
      </div>
    </Dialog>
  );
}
