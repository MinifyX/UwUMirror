import { Button, Icon, ICONS, NyuScene, Tag } from '@uwusuite/design';
import { useEffect, useRef, useState } from 'react';
import type { AudioStatus } from '../lib/api';
import { streamIcon, streamSource } from '../lib/devices';
import { t, useLanguage } from '../lib/i18n';
import { platform } from '../lib/platform';
import type { PlayerInfo } from '../lib/player';
import type { Stream } from '../lib/streams';

type Props = {
  stream: Stream;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  onStop: () => void;
};

const BACKENDS = { webcodecs: 'WebCodecs', mediasource: 'Media Source', none: '–' } as const;

function audioLabel(status: AudioStatus | null): string | null {
  switch (status) {
    case 'playing':
      return t('Ton an');
    case 'noDecoder':
      return t('Kein Ton: FFmpeg fehlt');
    case 'noOutput':
      return t('Kein Ton: kein Ausgabegerät');
    case 'unavailable':
      return t('Kein Ton vom Gerät');
    case 'off':
      return t('Ton aus');
    default:
      return null;
  }
}

/**
 * One stream on a dark stage, as big as fits. The picture is the player's own
 * element (a canvas or a video), moved in here while this view shows — the
 * player keeps decoding when the tab is in the background.
 */
export function StreamView({ stream, fullscreen, onToggleFullscreen, onStop }: Props) {
  useLanguage();
  // The button that was clicked would keep focus, and with it the full-screen
  // bar open (it shows while anything in it has focus).
  const toggle = () => {
    (document.activeElement as HTMLElement | null)?.blur();
    onToggleFullscreen();
  };
  const stageRef = useRef<HTMLDivElement>(null);
  const [info, setInfo] = useState<PlayerInfo>(stream.player.current());

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.prepend(stream.player.element);
    const unsubscribe = stream.player.subscribe(setInfo);
    return () => {
      unsubscribe();
      if (stream.player.element.parentElement === stage) stream.player.element.remove();
    };
  }, [stream.player]);

  const audioOnly = stream.kind === 'airplayaudio';
  const waiting = !audioOnly && info.frames === 0 && !info.error;
  const width = info.width || stream.width;
  const height = info.height || stream.height;
  const audio = audioLabel(stream.audio);

  // On the dark full-screen bar the quiet buttons take the stage's colours.
  const quiet = fullscreen ? 'text-stage-ink hover:bg-stage-border' : undefined;
  const bar = (
    <>
      <span className="flex min-w-0 items-center gap-2.5">
        <Icon icon={streamIcon(stream)} size="md" className="shrink-0" />
        <b className="truncate">{stream.name}</b>
        <span
          className={`font-mono text-caption whitespace-nowrap tabular-nums ${fullscreen ? 'text-stage-muted' : 'text-muted'}`}
          title={t('Dekodiert mit {backend}', { backend: BACKENDS[info.backend] })}
        >
          {streamSource(stream)}
          {width > 0 && ` · ${width} × ${height}`}
        </span>
      </span>
      {audio && (
        <Tag tone={stream.audio === 'playing' ? 'success' : 'neutral'} className="gap-1.5">
          <Icon icon={stream.audio === 'playing' ? ICONS.sound : ICONS.soundOff} size="xs" />
          {audio}
        </Tag>
      )}
      <span className="flex-1" />
      {!audioOnly && (
        <Button
          variant="ghost"
          size="sm"
          className={quiet}
          icon={fullscreen ? ICONS.exitFullscreen : ICONS.fullscreen}
          onClick={toggle}
          title={fullscreen ? t('Vollbild verlassen (F11)') : t('Vollbild (F11)')}
        >
          {fullscreen ? t('Vollbild verlassen') : t('Vollbild')}
        </Button>
      )}
      <Button variant="danger" size="sm" icon={ICONS.stop} onClick={onStop}>
        {t('Beenden')}
      </Button>
    </>
  );

  return (
    <div className="stream uwu-page" data-fullscreen={fullscreen}>
      {fullscreen ? (
        <div className="fullscreen-bar">{bar}</div>
      ) : (
        <div className="toolbar">{bar}</div>
      )}
      <div
        ref={stageRef}
        className="stage"
        onDoubleClick={audioOnly ? undefined : toggle}
        data-waiting={waiting || audioOnly || !!info.error}
      >
        {audioOnly && (
          <div className="relative grid max-w-[440px] justify-items-center gap-1 p-6 text-center leading-reading text-stage-muted">
            <NyuScene name="welcome" className="mb-2.5 h-36 w-auto" />
            <p className="text-section font-bold text-stage-ink">
              {t('{name} spielt Musik über diesen Computer', { name: stream.name })}
            </p>
            <p>{t('Nur Ton, kein Bild. Lautstärke und Titel steuerst du am Gerät.')}</p>
          </div>
        )}
        {waiting && (
          <div className="relative grid max-w-[440px] justify-items-center gap-1 p-6 text-center leading-reading text-stage-muted">
            <NyuScene name="connecting" className="mb-2.5 h-36 w-auto" />
            <p className="text-section font-bold text-stage-ink">
              {t('Warte auf das erste Bild…')}
            </p>
            <p>{t('Das dauert meist nur einen Moment.')}</p>
          </div>
        )}
        {info.error && (
          <div className="relative grid max-w-[440px] justify-items-center gap-1 p-6 text-center leading-reading text-stage-muted">
            <p className="text-section font-bold text-stage-ink">
              {t('Dieses System kann das Video nicht anzeigen')}
            </p>
            <p>
              {platform() === 'linux'
                ? t(
                    'Für H.264 braucht die WebView GStreamers Plugins: Pakete gstreamer1.0-libav und gstreamer1.0-plugins-good (Arch: gst-libav, gst-plugins-good).',
                  )
                : t('Der Video-Decoder des Systems hat das Bild abgelehnt.')}
            </p>
          </div>
        )}
        {stream.paused && !waiting && (
          <div className="absolute bottom-[18px] left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-pill border border-stage-border bg-stage-overlay px-3.5 py-2 text-meta text-stage-ink">
            <Icon icon={ICONS.pause} />
            {t('Pausiert – der Bildschirm ist gesperrt oder die App im Hintergrund.')}
          </div>
        )}
      </div>
    </div>
  );
}
