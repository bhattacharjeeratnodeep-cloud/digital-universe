import { assetUrl } from '../utils/assets';

export interface BgmTrack {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  src: string;
  durationSeconds: number;
}

/**
 * Sequential homepage BGM playlist mapped strictly to the uploaded audio files.
 * Note: Only 4 MP3 files were uploaded in INPUT 2A; "Harry Potter / Hedwig's Theme"
 * was not included in the upload and is intentionally omitted rather than faked.
 */
export const BGM_PLAYLIST: readonly BgmTrack[] = [
  {
    id: 'got-theme',
    order: 1,
    title: 'Game of Thrones Theme',
    subtitle: 'Track 1',
    src: assetUrl('/assets/uploaded_media_0_1796477853622.mp3'),
    durationSeconds: 179.62,
  },
  {
    id: 'love-story',
    order: 2,
    title: 'Love Story',
    subtitle: 'Track 2',
    src: assetUrl('/assets/uploaded_media_1_1796477853622.mp3'),
    durationSeconds: 250.85,
  },
  {
    id: 'golden-brown',
    order: 3,
    title: 'Golden Brown',
    subtitle: 'Track 3',
    src: assetUrl('/assets/uploaded_media_2_1796477853622.mp3'),
    durationSeconds: 189.39,
  },
  {
    id: 'davy-jones',
    order: 4,
    title: 'Davy Jones Theme',
    subtitle: 'Track 4',
    src: assetUrl('/assets/uploaded_media_3_1796477853622.mp3'),
    durationSeconds: 198.69,
  },
];
