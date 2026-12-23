import { Button, Card, Hint, Icon, ICONS, StatusLine } from '@uwusuite/design';
import { useState } from 'react';
import { api, errorText, type AdbStatus, type Device } from '../lib/api';
import { t, useLanguage } from '../lib/i18n';
import { platform } from '../lib/platform';
import type { Stream } from '../lib/streams';

type Props = {
  adb: AdbStatus | null;
  devices: Device[];
  /** Why the device list couldn't be read, if it couldn't. */
  error: string | null;
  streams: Stream[];
  onPair: () => void;
  onMirror: (device: Device) => Promise<void>;
  onShow: (id: number) => void;
  /** adb was fetched or chosen: look again. */
  onRefresh: () => void;
};

function deviceName(device: Device): string {
  return device.model ?? device.serial.replace(/\._adb-tls-connect\._tcp\.?$/, '');
}

/** The distro package with adb in it, for systems Google builds none for. */
function adbPackageHint(): string {
  return platform() === 'linux'
    ? t('Installiere das Paket „adb“ (Debian/Ubuntu) oder „android-tools“ (Arch) und suche erneut.')
    : t('Installiere Googles Android Platform-Tools und suche erneut.');
}

/** Android phones adb knows, and how to add one. */
export function AndroidCard({
  adb,
  devices,
  error,
  streams,
  onPair,
  onMirror,
  onShow,
  onRefresh,
}: Props) {
  useLanguage();
  const [starting, setStarting] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const download = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      await api.androidDownloadAdb();
      onRefresh();
    } catch (e) {
      setDownloadError(errorText(e));
    } finally {
      setDownloading(false);
    }
  };

  const mirror = async (device: Device) => {
    setStarting(device.serial);
    try {
      await onMirror(device);
    } finally {
      setStarting(null);
    }
  };

  const running = (device: Device) =>
    streams.find((s) => s.kind === 'android' && s.address === device.serial);

  return (
    <Card
      title="Android"
      subtitle={t('Über kabelloses Debugging oder USB')}
      icon={ICONS.android}
      aside={
        adb?.path && (
          <Button variant="primary" size="sm" icon={ICONS.qrCode} onClick={onPair}>
            {t('Handy koppeln')}
          </Button>
        )
      }
    >
      {adb === null && <StatusLine state="connecting">{t('Sucht adb…')}</StatusLine>}

      {adb && !adb.path && (
        <Hint className="flex gap-2.5">
          <Icon icon={ICONS.info} className="mt-0.5 shrink-0 text-muted" />
          <div className="grid gap-1.5">
            <p className="font-bold">{t('adb fehlt noch')}</p>
            <p>
              {t(
                'Android-Handys spiegelt UwUMirror über adb, Googles Werkzeug für Entwickler. Es kommt nicht mit UwUMirror mit, weil dafür Googles eigene Bedingungen gelten.',
              )}{' '}
              {!adb.canDownload && adbPackageHint()}
            </p>
            <div className="flex flex-wrap gap-2">
              {adb.canDownload && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={ICONS.download}
                  busy={downloading}
                  onClick={() => void download()}
                >
                  {downloading ? t('Lädt von Google…') : t('Von Google laden')}
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={onRefresh}>
                {t('Erneut suchen')}
              </Button>
            </div>
            {downloadError && <p className="text-danger-ink">{downloadError}</p>}
          </div>
        </Hint>
      )}

      {adb?.path && (
        <>
          {error && <StatusLine state="error">{error}</StatusLine>}
          {devices.length === 0 && !error ? (
            <p className="text-muted">
              {t('Noch kein Handy da. Einmal koppeln, dann taucht es hier von selbst auf.')}
            </p>
          ) : (
            <ul className="grid gap-1.5">
              {devices.map((device) => {
                const stream = running(device);
                return (
                  <li
                    key={device.serial}
                    className="flex items-center gap-3 rounded-control border border-hairline bg-canvas py-2 pr-2 pl-3"
                  >
                    <Icon
                      icon={device.wireless ? ICONS.wifi : ICONS.wired}
                      className="shrink-0 text-muted"
                    />
                    <span className="grid min-w-0 flex-1">
                      <b className="truncate font-semibold">{deviceName(device)}</b>
                      <span className="text-caption text-muted">
                        {device.state === 'device' && (device.wireless ? t('WLAN') : 'USB')}
                        {device.state === 'unauthorized' && t('Auf dem Handy erlauben')}
                        {device.state === 'offline' && t('Nicht erreichbar')}
                        {!['device', 'unauthorized', 'offline'].includes(device.state) &&
                          device.state}
                      </span>
                    </span>
                    {stream ? (
                      <Button variant="secondary" size="sm" onClick={() => onShow(stream.id)}>
                        {t('Zeigen')}
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        busy={starting === device.serial}
                        disabled={device.state !== 'device' || starting !== null}
                        onClick={() => void mirror(device)}
                      >
                        {starting === device.serial ? t('Startet…') : t('Spiegeln')}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <details className="uwu-disclosure">
            <summary className="text-meta font-semibold text-accent-ink">
              {t('So bereitest du das Handy vor')}
            </summary>
            <ol className="steps mt-2.5">
              <li>
                {t(
                  'Einstellungen → Über das Telefon → sieben Mal auf „Build-Nummer“ tippen. Das schaltet die Entwickleroptionen frei.',
                )}
              </li>
              <li>
                {t(
                  'Einstellungen → System → Entwickleroptionen → „Kabelloses Debugging“ einschalten (ab Android 11). Ältere Handys: „USB-Debugging“ und ein Kabel.',
                )}
              </li>
              <li>
                {t('Hier auf „Handy koppeln“ und auf dem Handy „Gerät über QR-Code koppeln“.')}
              </li>
            </ol>
          </details>
        </>
      )}
    </Card>
  );
}
