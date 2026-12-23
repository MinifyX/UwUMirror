/**
 * How a stream is named and pictured in tabs and lists.
 */

import type { StreamState } from './api';
import { t } from './i18n';
import { ICONS } from '@uwusuite/design';
import type { LucideIcon } from 'lucide-react';

/** An icon for what is mirroring: iPhone, iPad, Mac, sound only, Android. */
export function streamIcon(stream: Pick<StreamState, 'kind' | 'model'>): LucideIcon {
  if (stream.kind === 'android') return ICONS.android;
  if (stream.kind === 'airplayaudio') return ICONS.sound;
  const model = stream.model ?? '';
  if (model.startsWith('iPad')) return ICONS.tablet;
  if (/^(Mac|iMac)/.test(model)) return ICONS.laptop;
  return ICONS.phone;
}

/** "AirPlay", "AirPlay-Ton" or "Android". */
export function streamSource(stream: Pick<StreamState, 'kind'>): string {
  switch (stream.kind) {
    case 'airplay':
      return 'AirPlay';
    case 'airplayaudio':
      return t('AirPlay-Ton');
    default:
      return 'Android';
  }
}
