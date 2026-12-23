import {
  AccentPicker,
  Button,
  Dialog,
  NavIndicator,
  NyuScene,
  Segmented as UwuSegmented,
  SettingRow,
  Switch,
  TextInput,
} from '@uwusuite/design';
import { useEffect, useState } from 'react';
import { api, errorText, type AdbStatus, type AppInfo } from '../lib/api';
import { N_, t, useLanguage } from '../lib/i18n';
import { receiverName, updateSettings, useSettings, type Settings } from '../lib/settings';

export type SettingsSection = 'general' | 'airplay' | 'android' | 'about';

const SECTIONS: { id: SettingsSection; label: string }[] = [
  { id: 'general', label: N_('Allgemein') },
  { id: 'airplay', label: N_('AirPlay') },
  { id: 'android', label: N_('Android') },
  { id: 'about', label: N_('Über UwUMirror') },
];

type Props = {
  onClose: () => void;
  computer: string;
  info: AppInfo | null;
};

/** The package's Segmented with this file's [value, text] pairs. */
function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  describedBy,
}: {
  label: string;
  describedBy?: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  return (
    <UwuSegmented
      label={label}
      describedBy={describedBy}
      value={value}
      onChange={onChange}
      options={options.map(([option, text]) => ({ value: option, label: text }))}
    />
  );
}

function General({ settings }: { settings: Settings }) {
  return (
    <>
      <SettingRow label={t('Sprache')}>
        <Segmented
          label={t('Sprache')}
          value={settings.language}
          options={[
            ['system', t('System')],
            ['de', 'Deutsch'],
            ['en', 'English'],
          ]}
          onChange={(language) => updateSettings({ language })}
        />
      </SettingRow>
      <SettingRow label={t('Farbschema')}>
        <Segmented
          label={t('Farbschema')}
          value={settings.theme}
          options={[
            ['system', t('System')],
            ['light', t('Hell')],
            ['dark', t('Dunkel')],
          ]}
          onChange={(theme) => updateSettings({ theme })}
        />
      </SettingRow>
      <SettingRow label={t('Akzentfarbe')}>
        <AccentPicker
          label={t('Akzentfarbe')}
          value={settings.accent}
          onChange={(accent) => updateSettings({ accent })}
        />
      </SettingRow>
      <SettingRow
        label={t('Animationen')}
        description={t('Übergänge, das Aufdecken beim Start und Nyus Hüpfer.')}
      >
        {({ describedBy }) => (
          <Segmented
            describedBy={describedBy}
            label={t('Animationen')}
            value={settings.motion}
            options={[
              ['system', t('System')],
              ['on', t('An')],
              ['off', t('Aus')],
            ]}
            onChange={(motion) => updateSettings({ motion })}
          />
        )}
      </SettingRow>
      <SettingRow
        label={t('Video-Decoder')}
        description={t(
          'Automatisch nimmt WebCodecs, wo es geht. Zeigt ein Stream kein Bild, hilft vielleicht der andere Weg. Gilt ab dem nächsten Stream.',
        )}
      >
        {({ describedBy }) => (
          <Segmented
            describedBy={describedBy}
            label={t('Video-Decoder')}
            value={settings.decoder}
            options={[
              ['auto', t('Automatisch')],
              ['webcodecs', 'WebCodecs'],
              ['mediasource', 'Media Source'],
            ]}
            onChange={(decoder) => updateSettings({ decoder })}
          />
        )}
      </SettingRow>
      <SettingRow
        label={t('Neue Streams sofort zeigen')}
        description={t('Beginnt ein Gerät zu spiegeln, wechselt UwUMirror gleich zu seinem Tab.')}
      >
        {({ describedBy }) => (
          <Switch
            describedBy={describedBy}
            checked={settings.showNewStreams}
            onChange={(showNewStreams) => updateSettings({ showNewStreams })}
            label={t('Neue Streams sofort zeigen')}
          />
        )}
      </SettingRow>
      <SettingRow
        label={t('Neue Streams im Vollbild')}
        description={t('Praktisch, wenn dieser Computer am Fernseher oder Beamer hängt.')}
      >
        {({ describedBy }) => (
          <Switch
            describedBy={describedBy}
            checked={settings.fullscreenNewStreams}
            disabled={!settings.showNewStreams}
            onChange={(fullscreenNewStreams) => updateSettings({ fullscreenNewStreams })}
            label={t('Neue Streams im Vollbild')}
          />
        )}
      </SettingRow>
      <SettingRow
        label={t('Ausführliches Protokoll')}
        description={t(
          'Schreibt jeden Schritt mit. Hilft, wenn etwas nicht klappt und du einen Fehler melden willst.',
        )}
      >
        {({ describedBy }) => (
          <Switch
            describedBy={describedBy}
            checked={settings.detailedLog}
            onChange={(detailedLog) => updateSettings({ detailedLog })}
            label={t('Ausführliches Protokoll')}
          />
        )}
      </SettingRow>
      <SettingRow
        label={t('Protokoll')}
        description={t(
          'uwumirror.log, und vom Start davor uwumirror.old.log. Es bleibt auf diesem Computer.',
        )}
      >
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            void api.openLogFolder().catch((error) => console.warn('log folder', error))
          }
        >
          {t('Ordner öffnen')}
        </Button>
      </SettingRow>
    </>
  );
}

function Airplay({ settings, computer }: { settings: Settings; computer: string }) {
  const [name, setName] = useState(settings.receiverName);
  return (
    <>
      <SettingRow
        label={t('AirPlay-Empfang')}
        description={t('Solange er an ist, darf jedes Gerät in deinem Netzwerk hierher spiegeln.')}
      >
        {({ describedBy }) => (
          <Switch
            describedBy={describedBy}
            checked={settings.airplayEnabled}
            onChange={(airplayEnabled) => updateSettings({ airplayEnabled })}
            label={t('AirPlay-Empfang')}
          />
        )}
      </SettingRow>
      <SettingRow
        label={t('Name')}
        description={t('So heißt dieser Computer in der Liste auf dem iPhone.')}
      >
        {({ describedBy }) => (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              updateSettings({ receiverName: name });
            }}
          >
            <TextInput
              aria-describedby={describedBy}
              aria-label={t('Name')}
              className="w-60"
              value={name}
              maxLength={60}
              placeholder={receiverName({ ...settings, receiverName: '' }, computer)}
              onChange={(event) => setName(event.target.value)}
              onBlur={() => updateSettings({ receiverName: name })}
            />
          </form>
        )}
      </SettingRow>
      <SettingRow
        label={t('Auflösung')}
        description={t(
          'Die Größe, um die UwUMirror bittet. Das Gerät schickt höchstens seine eigene.',
        )}
      >
        {({ describedBy }) => (
          <Segmented
            describedBy={describedBy}
            label={t('Auflösung')}
            value={settings.airplayResolution}
            options={[
              ['720p', '720p'],
              ['1080p', '1080p'],
              ['1440p', '1440p'],
              ['2160p', '4K'],
            ]}
            onChange={(airplayResolution) => updateSettings({ airplayResolution })}
          />
        )}
      </SettingRow>
      <SettingRow label={t('Bilder pro Sekunde')}>
        <Segmented
          label={t('Bilder pro Sekunde')}
          value={settings.airplayFps}
          options={[
            [30, '30'],
            [60, '60'],
          ]}
          onChange={(airplayFps) => updateSettings({ airplayFps })}
        />
      </SettingRow>
      <SettingRow
        label={t('Ton')}
        description={t('Spielt den Ton des Geräts hier ab. Beim Spiegeln braucht das FFmpeg.')}
      >
        {({ describedBy }) => (
          <Switch
            describedBy={describedBy}
            checked={settings.airplayAudio}
            onChange={(airplayAudio) => updateSettings({ airplayAudio })}
            label={t('Ton')}
          />
        )}
      </SettingRow>
    </>
  );
}

function Android({ settings }: { settings: Settings }) {
  const [adb, setAdb] = useState<AdbStatus | null>(null);
  const [path, setPath] = useState(settings.adbPath);
  const [downloading, setDownloading] = useState(false);
  const [result, setResult] = useState<{ text: string; error: boolean } | null>(null);

  const refresh = () =>
    void api
      .androidChooseAdb(settings.adbPath || null)
      .then(() => api.androidStatus())
      .then(setAdb)
      .catch(() => undefined);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(refresh, [settings.adbPath]);

  return (
    <>
      <SettingRow
        label={t('Größe')}
        description={t('Die längere Seite des Bildes. Kleiner ist flüssiger im WLAN.')}
      >
        {({ describedBy }) => (
          <Segmented
            describedBy={describedBy}
            label={t('Größe')}
            value={settings.androidMaxSize}
            options={[
              [1280, '1280'],
              [1920, '1920'],
              [2560, '2560'],
              [0, t('Original')],
            ]}
            onChange={(androidMaxSize) => updateSettings({ androidMaxSize })}
          />
        )}
      </SettingRow>
      <SettingRow
        label={t('Bitrate')}
        description={t('Mehr sieht schärfer aus und braucht mehr WLAN.')}
      >
        {({ describedBy }) => (
          <Segmented
            describedBy={describedBy}
            label={t('Bitrate')}
            value={settings.androidBitRate}
            options={[
              [4, '4 Mbit/s'],
              [8, '8'],
              [16, '16'],
              [24, '24'],
            ]}
            onChange={(androidBitRate) => updateSettings({ androidBitRate })}
          />
        )}
      </SettingRow>
      <SettingRow label={t('Bilder pro Sekunde')}>
        <Segmented
          label={t('Bilder pro Sekunde')}
          value={settings.androidFps}
          options={[
            [30, '30'],
            [60, '60'],
          ]}
          onChange={(androidFps) => updateSettings({ androidFps })}
        />
      </SettingRow>
      <SettingRow
        label={t('Ton')}
        description={t('Ab Android 11. Der Ton spielt dann hier statt auf dem Handy.')}
      >
        {({ describedBy }) => (
          <Switch
            describedBy={describedBy}
            checked={settings.androidAudio}
            onChange={(androidAudio) => updateSettings({ androidAudio })}
            label={t('Ton')}
          />
        )}
      </SettingRow>
      <SettingRow
        label="adb"
        description={
          adb?.path
            ? t('{path} ({version})', { path: adb.path, version: adb.version ?? '?' })
            : t('Nicht gefunden.')
        }
      >
        {adb?.canDownload && (
          <Button
            variant="secondary"
            size="sm"
            busy={downloading}
            onClick={() => {
              setDownloading(true);
              setResult(null);
              api
                .androidDownloadAdb()
                .then(() => {
                  setResult({ text: t('Googles Platform-Tools sind da.'), error: false });
                  refresh();
                })
                .catch((error) => setResult({ text: errorText(error), error: true }))
                .finally(() => setDownloading(false));
            }}
          >
            {downloading ? t('Lädt…') : adb.own ? t('Neu laden') : t('Von Google laden')}
          </Button>
        )}
      </SettingRow>
      {result && (
        <p
          className={result.error ? 'pb-2 text-meta text-danger-ink' : 'pb-2 text-meta text-muted'}
          role={result.error ? 'alert' : 'status'}
        >
          {result.text}
        </p>
      )}
      <SettingRow
        label={t('Eigenes adb')}
        description={t('Pfad zu einem bestimmten adb. Leer lassen, damit UwUMirror selbst sucht.')}
      >
        {({ describedBy }) => (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              updateSettings({ adbPath: path.trim() });
            }}
          >
            <TextInput
              aria-describedby={describedBy}
              aria-label={t('Eigenes adb')}
              className="w-60"
              value={path}
              spellCheck={false}
              placeholder={t('automatisch')}
              onChange={(event) => setPath(event.target.value)}
              onBlur={() => updateSettings({ adbPath: path.trim() })}
            />
          </form>
        )}
      </SettingRow>
    </>
  );
}

function About({ info }: { info: AppInfo | null }) {
  const link = (url: string, text: string) => (
    <Button variant="secondary" size="sm" onClick={() => void api.openLink(url)}>
      {text}
    </Button>
  );
  return (
    <div className="grid justify-items-center gap-2 py-4 text-center">
      <NyuScene name="about" className="h-32 w-auto" />
      <p className="text-title font-extrabold tracking-[-0.02em]">
        <span className="text-brand-pink-solid">UwU</span>Mirror
      </p>
      <p className="text-meta text-muted tabular-nums">{info?.version ?? ''}</p>
      <p className="max-w-[440px] leading-reading text-muted">
        {t(
          'Spiegelt iPhones, iPads, Macs und Android-Handys auf deinen Computer. Im eigenen Netzwerk, ohne Cloud, ohne Konto, ohne Telemetrie.',
        )}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {link('https://github.com/MinifyX/UwUMirror', t('Projektseite'))}
        {link('https://github.com/MinifyX/UwUMirror/releases', t('Neue Versionen'))}
      </div>
      <details className="uwu-disclosure mt-3 grid max-w-[520px] gap-2 text-left text-meta leading-reading text-muted [&>p]:mt-2">
        <summary className="font-semibold text-ink">{t('Lizenzen und Dank')}</summary>
        <p>{t('UwUMirror ist freie Software unter der GNU AGPL v3.0.')}</p>
        <p>
          {t(
            'AirPlay-Empfang nach dem Vorbild von UxPlay, RPiPlay und shairplay; die FairPlay-Entschlüsselung (playfair) stammt aus UxPlay, GNU GPL v3.',
          )}
        </p>
        <p>
          {t('Android-Spiegelung mit dem Server von scrcpy {version} (Genymobile, Apache-2.0).', {
            version: info?.scrcpy ?? '',
          })}
        </p>
        <p>
          {info?.ffmpeg
            ? t('Ton über FFmpeg (libavcodec {version}) vom System, LGPL.', {
                version: info.ffmpeg,
              })
            : t('Ton über FFmpeg vom System, sobald es installiert ist (LGPL).')}
        </p>
        <p>
          {t(
            'AirPlay, iPhone, iPad und Mac sind Marken von Apple Inc., Android ist eine Marke von Google LLC. UwUMirror hat mit beiden nichts zu tun.',
          )}
        </p>
      </details>
    </div>
  );
}

/** Settings: a section list beside the section's rows. */
export function SettingsDialog({ onClose, computer, info }: Props) {
  useLanguage();
  const settings = useSettings();
  const [section, setSection] = useState<SettingsSection>('general');
  return (
    <Dialog open title={t('Einstellungen')} width="lg" fixedHeight onClose={onClose}>
      <div className="grid min-h-0 grid-cols-[170px_minmax(0,1fr)] gap-6 px-6 pb-6">
        <nav className="relative isolate flex flex-col gap-0.5" aria-label={t('Bereiche')}>
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={section === item.id ? 'page' : undefined}
              onClick={() => setSection(item.id)}
              className="min-h-9 rounded-control px-3 py-2 text-left text-body text-muted hover:bg-elevated aria-[current=page]:bg-accent-tint aria-[current=page]:font-semibold aria-[current=page]:text-accent-ink"
            >
              {t(item.label)}
            </button>
          ))}
          <NavIndicator />
        </nav>
        <div className="min-w-0">
          {section === 'general' && <General settings={settings} />}
          {section === 'airplay' && <Airplay settings={settings} computer={computer} />}
          {section === 'android' && <Android settings={settings} />}
          {section === 'about' && <About info={info} />}
        </div>
      </div>
    </Dialog>
  );
}
