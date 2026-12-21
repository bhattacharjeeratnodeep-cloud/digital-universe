import { useEffect, useMemo, useRef, useState } from 'react';
import { WALLPAPER_ITEMS } from '../data/wallpapers';

interface CardTemplate {
  id: string;
  name: string;
  theme: 'Birthday' | 'Friendship' | 'Appreciation' | 'Congratulations' | 'Inspirational';
  format: 'portrait' | 'square';
  width: number;
  height: number;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  accent: string;
  textColor: string;
  borderColor: string;
  motif: 'stars' | 'arch' | 'rays' | 'crest' | 'aurora' | 'petals';
}

interface CardRenderOptions {
  backgroundImage?: HTMLImageElement | null;
  backgroundScale?: number;
  backgroundPositionX?: number;
  backgroundPositionY?: number;
  textPositionX?: number;
  textPositionY?: number;
  fontSize?: number;
  dedication?: string;
  insideMessage?: string;
  presetCaption?: string;
  side?: 'front' | 'inside';
}

interface GiftPreset {
  id: string;
  label: string;
  templateId: string;
  recipient: string;
  caption: string;
}

const GIFT_PRESETS: readonly GiftPreset[] = [
  { id: 'friend', label: 'Friend', templateId: 'p-5', recipient: 'Dear Friend', caption: 'FOR A FRIEND' },
  { id: 'bestie', label: 'Best Friend / Bestie', templateId: 'p-7', recipient: 'Dear Bestie', caption: 'BEST FRIENDS' },
  { id: 'boyfriend', label: 'Boyfriend', templateId: 'p-3', recipient: 'Dear Boyfriend', caption: 'FOR HIM' },
  { id: 'girlfriend', label: 'Girlfriend', templateId: 'p-7', recipient: 'Dear Girlfriend', caption: 'FOR HER' },
  { id: 'partner', label: 'Couple / Partner', templateId: 'p-7', recipient: 'Dear Partner', caption: 'TOGETHER' },
  { id: 'brother', label: 'Brother', templateId: 'p-6', recipient: 'Dear Brother', caption: 'FOR YOUR BROTHER' },
  { id: 'sister', label: 'Sister', templateId: 'p-7', recipient: 'Dear Sister', caption: 'FOR YOUR SISTER' },
  { id: 'mother', label: 'Mother', templateId: 'p-3', recipient: 'Dear Mom', caption: 'FOR MOM' },
  { id: 'father', label: 'Father', templateId: 'p-6', recipient: 'Dear Dad', caption: 'FOR DAD' },
  { id: 'parents', label: 'Parents', templateId: 'p-3', recipient: 'Dear Mom and Dad', caption: 'FOR PARENTS' },
  { id: 'birthday', label: 'Birthday', templateId: 'p-1', recipient: 'Dear Friend', caption: 'HAPPY BIRTHDAY' },
  { id: 'anniversary', label: 'Anniversary', templateId: 'p-7', recipient: 'Dear Love', caption: 'HAPPY ANNIVERSARY' },
  { id: 'appreciation', label: 'Appreciation', templateId: 'p-3', recipient: 'Dear Friend', caption: 'WITH GRATITUDE' },
  { id: 'congratulations', label: 'Congratulations', templateId: 'p-6', recipient: 'Dear Friend', caption: 'WELL DONE' },
  { id: 'just-because', label: 'Just Because', templateId: 'p-4', recipient: 'Dear Friend', caption: 'JUST BECAUSE' },
];

export const CARD_TEMPLATES: readonly CardTemplate[] = [
  // 8 Portrait Designs (1080 x 1350)
  { id: 'p-1', name: 'Golden Spire', theme: 'Birthday', format: 'portrait', width: 1080, height: 1350, bgTop: '#161124', bgMid: '#3a291a', bgBottom: '#0c0912', accent: '#f5d694', textColor: '#fff7e8', borderColor: '#d9b46d', motif: 'arch' },
  { id: 'p-2', name: 'Starlight Wish', theme: 'Birthday', format: 'portrait', width: 1080, height: 1350, bgTop: '#0b1026', bgMid: '#1f254f', bgBottom: '#090b17', accent: '#ffd996', textColor: '#f7f3eb', borderColor: '#b89858', motif: 'stars' },
  { id: 'p-3', name: 'Royal Gratitude', theme: 'Appreciation', format: 'portrait', width: 1080, height: 1350, bgTop: '#23141c', bgMid: '#592e3b', bgBottom: '#120b10', accent: '#f6cfa0', textColor: '#fff4ea', borderColor: '#e0b07e', motif: 'crest' },
  { id: 'p-4', name: 'Dawn Rays', theme: 'Inspirational', format: 'portrait', width: 1080, height: 1350, bgTop: '#122126', bgMid: '#244b4d', bgBottom: '#0c1518', accent: '#a8ebd9', textColor: '#f2fcf9', borderColor: '#76c7b5', motif: 'rays' },
  { id: 'p-5', name: 'Velvet Horizon', theme: 'Friendship', format: 'portrait', width: 1080, height: 1350, bgTop: '#24182f', bgMid: '#4f3266', bgBottom: '#120d1a', accent: '#f2c6de', textColor: '#fbf5fc', borderColor: '#c792c2', motif: 'aurora' },
  { id: 'p-6', name: 'Amber Laurel', theme: 'Congratulations', format: 'portrait', width: 1080, height: 1350, bgTop: '#221a0d', bgMid: '#63461a', bgBottom: '#120e08', accent: '#ffe18c', textColor: '#fff9eb', borderColor: '#e3bc5b', motif: 'crest' },
  { id: 'p-7', name: 'Rosewood Note', theme: 'Friendship', format: 'portrait', width: 1080, height: 1350, bgTop: '#2e161d', bgMid: '#6e343c', bgBottom: '#170c10', accent: '#ffccb3', textColor: '#fff4f0', borderColor: '#e39e88', motif: 'petals' },
  { id: 'p-8', name: 'Obsidian Crown', theme: 'Appreciation', format: 'portrait', width: 1080, height: 1350, bgTop: '#0d0d14', bgMid: '#1f1d2e', bgBottom: '#07070b', accent: '#ebd094', textColor: '#f8f2e4', borderColor: '#d4af63', motif: 'arch' },

  // 4 Square Designs (1080 x 1080)
  { id: 's-1', name: 'Midnight Gold', theme: 'Birthday', format: 'square', width: 1080, height: 1080, bgTop: '#141124', bgMid: '#2d2142', bgBottom: '#0c0914', accent: '#f7d68d', textColor: '#fff8ec', borderColor: '#d9b46d', motif: 'stars' },
  { id: 's-2', name: 'Warm Lantern', theme: 'Appreciation', format: 'square', width: 1080, height: 1080, bgTop: '#2b1b12', bgMid: '#6e4021', bgBottom: '#160f0b', accent: '#ffd59a', textColor: '#fff6ea', borderColor: '#e6b173', motif: 'rays' },
  { id: 's-3', name: 'Emerald Spark', theme: 'Congratulations', format: 'square', width: 1080, height: 1080, bgTop: '#0d221c', bgMid: '#1d4d3e', bgBottom: '#091411', accent: '#9ff0ca', textColor: '#f0fff7', borderColor: '#69c99e', motif: 'crest' },
  { id: 's-4', name: 'Cosmic Bloom', theme: 'Inspirational', format: 'square', width: 1080, height: 1080, bgTop: '#121833', bgMid: '#372863', bgBottom: '#0b0d1e', accent: '#d8c4ff', textColor: '#f7f3ff', borderColor: '#a88de0', motif: 'aurora' },
];

const FONT_OPTIONS = [
  { label: 'Classic Serif', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Royal Display', value: '"Cinzel", Georgia, serif' },
  { label: 'Modern Clean', value: '"Plus Jakarta Sans", Arial, sans-serif' },
  { label: 'Poetic Italic', value: 'italic Georgia, serif' },
];

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const paragraphs = text.split('\n');
  let y = startY;
  for (const para of paragraphs) {
    const words = para.split(' ');
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = word;
        y += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
  }
  return y;
}

function renderCardToCanvas(
  canvas: HTMLCanvasElement,
  tpl: CardTemplate,
  recipient: string,
  sender: string,
  message: string,
  align: CanvasTextAlign,
  fontFamily: string,
  accentOverride: string,
  textOverride: string,
  scale = 1,
  options: CardRenderOptions = {}
) {
  canvas.width = Math.round(tpl.width * scale);
  canvas.height = Math.round(tpl.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);
  const w = tpl.width;
  const h = tpl.height;
  const accent = accentOverride || tpl.accent;
  const ink = textOverride || tpl.textColor;

  const bg = ctx.createLinearGradient(0, 0, w * 0.25, h);
  bg.addColorStop(0, tpl.bgTop);
  bg.addColorStop(0.55, tpl.bgMid);
  bg.addColorStop(1, tpl.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const backgroundImage = options.backgroundImage;
  if (backgroundImage && backgroundImage.naturalWidth > 0) {
    const coverScale = Math.max(w / backgroundImage.naturalWidth, h / backgroundImage.naturalHeight);
    const drawScale = coverScale * (options.backgroundScale ?? 1);
    const drawWidth = backgroundImage.naturalWidth * drawScale;
    const drawHeight = backgroundImage.naturalHeight * drawScale;
    const x = (w - drawWidth) * ((options.backgroundPositionX ?? 50) / 100);
    const y = (h - drawHeight) * ((options.backgroundPositionY ?? 50) / 100);
    ctx.drawImage(backgroundImage, x, y, drawWidth, drawHeight);
    const contrast = ctx.createLinearGradient(0, 0, 0, h);
    contrast.addColorStop(0, 'rgba(5, 7, 16, 0.38)');
    contrast.addColorStop(0.52, 'rgba(5, 7, 16, 0.58)');
    contrast.addColorStop(1, 'rgba(5, 7, 16, 0.74)');
    ctx.fillStyle = contrast;
    ctx.fillRect(0, 0, w, h);
  }

  // Decorative original motif
  ctx.save();
  if (tpl.motif === 'stars') {
    for (let i = 0; i < 42; i += 1) {
      const sx = ((i * 227) % (w - 120)) + 60;
      const sy = ((i * 389) % (h - 120)) + 60;
      const sr = (i % 3) + 1.5;
      ctx.fillStyle = i % 4 === 0 ? accent : 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tpl.motif === 'rays') {
    const glow = ctx.createRadialGradient(w * 0.2, h * 0.16, 20, w * 0.2, h * 0.16, w * 0.85);
    glow.addColorStop(0, `${accent}3d`);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  } else if (tpl.motif === 'aurora') {
    const a1 = ctx.createRadialGradient(w * 0.78, h * 0.28, 30, w * 0.78, h * 0.28, w * 0.65);
    a1.addColorStop(0, `${accent}33`);
    a1.addColorStop(1, 'transparent');
    ctx.fillStyle = a1;
    ctx.fillRect(0, 0, w, h);
  } else if (tpl.motif === 'petals') {
    ctx.fillStyle = `${accent}22`;
    for (let i = 0; i < 12; i += 1) {
      ctx.beginPath();
      ctx.ellipse(
        ((i * 193) % (w - 160)) + 80,
        ((i * 149) % (h - 160)) + 80,
        36,
        14,
        (i * Math.PI) / 6,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  } else if (tpl.motif === 'arch') {
    ctx.strokeStyle = `${accent}44`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.42, w * 0.34, Math.PI, 0);
    ctx.lineTo(w * 0.84, h * 0.84);
    ctx.lineTo(w * 0.16, h * 0.84);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.strokeStyle = `${accent}38`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.16, 46, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Ornate border
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.68;
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, w - 96, h - 96);
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 66, w - 132, h - 132);
  ctx.globalAlpha = 1;

  const textX = w * ((options.textPositionX ?? 50) / 100);
  const textOffsetY = ((options.textPositionY ?? 50) - 50) * (h / 120);
  if (options.side === 'inside') {
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = `600 30px ${fontFamily}`;
    ctx.fillText('A little note, just for you', w / 2, h * 0.31);
    ctx.fillRect(w * 0.39, h * 0.35, w * 0.22, 3);
    ctx.fillStyle = ink;
    ctx.font = `400 ${options.fontSize ?? 36}px ${fontFamily}`;
    drawWrappedText(
      ctx,
      options.insideMessage?.trim() || 'The best memories are the ones we make together.',
      w / 2,
      h * 0.45,
      w - 240,
      (options.fontSize ?? 36) * 1.5
    );
    ctx.fillStyle = accent;
    ctx.font = `italic 38px ${fontFamily}`;
    ctx.fillText(`— ${sender.trim() || 'With Appreciation'}`, w / 2, h * 0.79);
    ctx.textAlign = 'center';
    ctx.fillStyle = `${ink}77`;
    ctx.font = '500 20px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText("RATNO'S UNIVERSE", w / 2, h - 86);
    return;
  }

  const anchorX = Math.max(100, Math.min(w - 100, textX));
  ctx.textAlign = align;

  // Theme eyebrow
  ctx.fillStyle = accent;
  ctx.font = '600 28px Georgia, serif';
  ctx.fillText((options.presetCaption ?? tpl.theme).toUpperCase(), anchorX, h * 0.21 + textOffsetY);

  // Ornamental divider
  ctx.fillRect(anchorX - (align === 'center' ? 70 : align === 'right' ? 140 : 0), h * 0.245 + textOffsetY, 140, 3);

  // Recipient heading
  ctx.fillStyle = ink;
  const fontSize = options.fontSize ?? 36;
  ctx.font = `600 ${Math.round(fontSize * 1.6)}px ${fontFamily}`;
  drawWrappedText(ctx, recipient.trim() || 'Dear Friend', anchorX, h * 0.34 + textOffsetY, w - 240, fontSize * 2);

  // Personal message
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.92;
  ctx.font = `400 ${fontSize}px ${fontFamily}`;
  drawWrappedText(
    ctx,
    message.trim() || 'Wishing you bright mornings, genuine smiles, and unforgettable moments.',
    anchorX,
    h * 0.48 + textOffsetY,
    w - 240,
    fontSize * 1.5
  );
  ctx.globalAlpha = 1;

  if (options.dedication?.trim()) {
    ctx.fillStyle = accent;
    ctx.font = `italic ${Math.round(fontSize * 0.78)}px ${fontFamily}`;
    drawWrappedText(ctx, options.dedication.trim(), anchorX, h * 0.71 + textOffsetY, w - 240, fontSize * 1.1);
  }

  // Sender signature
  ctx.fillStyle = accent;
  ctx.font = `italic ${Math.round(fontSize * 1.05)}px ${fontFamily}`;
  ctx.fillText(`— ${sender.trim() || 'With Appreciation'}`, anchorX, h * 0.82 + textOffsetY);

  // Subtle footer mark
  ctx.textAlign = 'center';
  ctx.fillStyle = `${ink}77`;
  ctx.font = '500 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText("RATNO'S UNIVERSE", w / 2, h - 86);
}

export function GreetingCardTemplatePreview({ template }: { template: CardTemplate }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    renderCardToCanvas(
      canvasRef.current,
      template,
      'Dear Friend',
      'Ratnodeep',
      'Wishing you a day filled with joy, warmth, and wonder.',
      'center',
      FONT_OPTIONS[0].value,
      template.accent,
      template.textColor,
      0.32
    );
  }, [template]);

  return (
    <canvas
      ref={canvasRef}
      className="greeting-template-canvas"
      aria-label={`${template.name} greeting card design preview`}
    />
  );
}

/** Build a valid single-page PDF wrapping a JPEG image byte stream (no external libraries). */
function createSinglePagePdfFromJpeg(jpegBytes: Uint8Array, imgW: number, imgH: number): Blob {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let cursor = 0;

  const pushStr = (s: string) => {
    const b = enc.encode(s);
    chunks.push(b);
    cursor += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    cursor += b.length;
  };

  pushStr('%PDF-1.4\n');
  const pageW = Math.round(imgW * 0.5);
  const pageH = Math.round(imgH * 0.5);

  offsets.push(cursor);
  pushStr('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n');

  offsets.push(cursor);
  pushStr('2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n');

  offsets.push(cursor);
  pushStr(
    `3 0 obj << /Type /Page /Parent 2 0 R /Resources << /XObject << /Im0 4 0 R >> >> /MediaBox [0 0 ${pageW} ${pageH}] /Contents 5 0 R >> endobj\n`
  );

  offsets.push(cursor);
  pushStr(
    `4 0 obj << /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >> stream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream endobj\n');

  const contentStream = `q ${pageW} 0 0 ${pageH} 0 0 cm /Im0 Do Q`;
  offsets.push(cursor);
  pushStr(`5 0 obj << /Length ${contentStream.length} >> stream\n${contentStream}\nendstream endobj\n`);

  const xrefOffset = cursor;
  pushStr(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer << /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob(chunks as BlobPart[], { type: 'application/pdf' });
}

interface GreetingCardCreatorProps {
  onBack: () => void;
  onBackToFarewell?: () => void;
  backLabel?: string;
  initialTemplateId?: string;
}

export function GreetingCardCreator({
  onBack,
  onBackToFarewell,
  backLabel = 'Back to Gift Chamber',
  initialTemplateId,
}: GreetingCardCreatorProps) {
  const initialTemplate =
    CARD_TEMPLATES.find((item) => item.id === initialTemplateId) ?? CARD_TEMPLATES[0];
  const [templateId, setTemplateId] = useState(initialTemplate.id);
  const [presetId, setPresetId] = useState('friend');
  const [presetCaption, setPresetCaption] = useState<string>(initialTemplate.theme);
  const [recipient, setRecipient] = useState('Dear Friend');
  const [sender, setSender] = useState('Ratnodeep');
  const [message, setMessage] = useState(
    'Thank you for remembering my special day. May your days ahead be filled with laughter, courage, and quiet wonder.'
  );
  const [dedication, setDedication] = useState('');
  const [insideMessage, setInsideMessage] = useState('The best memories are the ones we make together.');
  const [align, setAlign] = useState<CanvasTextAlign>('center');
  const [fontFamily, setFontFamily] = useState(FONT_OPTIONS[0].value);
  const [accentColor, setAccentColor] = useState(initialTemplate.accent);
  const [textColor, setTextColor] = useState(initialTemplate.textColor);
  const [fontSize, setFontSize] = useState(36);
  const [textPositionX, setTextPositionX] = useState(50);
  const [textPositionY, setTextPositionY] = useState(50);
  const [wallpaperDevice, setWallpaperDevice] = useState<'PC' | 'Android'>('PC');
  const [backgroundSource, setBackgroundSource] = useState('');
  const [uploadedImageName, setUploadedImageName] = useState('');
  const [backgroundScale, setBackgroundScale] = useState(1);
  const [backgroundPositionX, setBackgroundPositionX] = useState(50);
  const [backgroundPositionY, setBackgroundPositionY] = useState(50);
  const [isBackgroundLoading, setIsBackgroundLoading] = useState(false);
  const [imageStatus, setImageStatus] = useState('');
  const [backgroundRevision, setBackgroundRevision] = useState(0);
  const [isFoldable, setIsFoldable] = useState(false);
  const [previewSide, setPreviewSide] = useState<'front' | 'inside'>('front');
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [hasDownloaded, setHasDownloaded] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const backgroundImageRef = useRef<HTMLImageElement | null>(null);
  const uploadedImageUrlRef = useRef<string | null>(null);
  const pdfObjectUrlRef = useRef<string | null>(null);
  const pdfRevokeTimerRef = useRef<number | null>(null);
  const template = CARD_TEMPLATES.find((t) => t.id === templateId) ?? CARD_TEMPLATES[0];
  const availableWallpapers = useMemo(
    () => WALLPAPER_ITEMS.filter((item) => item.deviceType === wallpaperDevice),
    [wallpaperDevice]
  );

  useEffect(() => {
    if (!backgroundSource) {
      backgroundImageRef.current = null;
      setIsBackgroundLoading(false);
      setBackgroundRevision((revision) => revision + 1);
      return;
    }

    let cancelled = false;
    backgroundImageRef.current = null;
    setIsBackgroundLoading(true);
    const image = new Image();
    image.onload = () => {
      if (cancelled) return;
      backgroundImageRef.current = image;
      setIsBackgroundLoading(false);
      setImageStatus('');
      setBackgroundRevision((revision) => revision + 1);
    };
    image.onerror = () => {
      if (cancelled) return;
      backgroundImageRef.current = null;
      setIsBackgroundLoading(false);
      setImageStatus('This image could not be loaded. Choose another image or use the card background.');
      setBackgroundRevision((revision) => revision + 1);
    };
    image.src = backgroundSource;
    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [backgroundSource]);

  useEffect(() => () => {
    if (uploadedImageUrlRef.current) URL.revokeObjectURL(uploadedImageUrlRef.current);
    if (pdfRevokeTimerRef.current !== null) window.clearTimeout(pdfRevokeTimerRef.current);
    if (pdfObjectUrlRef.current) URL.revokeObjectURL(pdfObjectUrlRef.current);
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    renderCardToCanvas(
      canvasRef.current,
      template,
      recipient,
      sender,
      message,
      align,
      fontFamily,
      accentColor,
      textColor,
      1,
      {
        backgroundImage: backgroundImageRef.current,
        backgroundScale,
        backgroundPositionX,
        backgroundPositionY,
        textPositionX,
        textPositionY,
        fontSize,
        dedication,
        insideMessage,
        presetCaption,
        side: isFoldable ? previewSide : 'front',
      }
    );
  }, [
    template,
    recipient,
    sender,
    message,
    align,
    fontFamily,
    accentColor,
    textColor,
    backgroundScale,
    backgroundPositionX,
    backgroundPositionY,
    textPositionX,
    textPositionY,
    fontSize,
    dedication,
    insideMessage,
    presetCaption,
    isFoldable,
    previewSide,
    backgroundRevision,
  ]);

  const handleSelectTemplate = (tpl: CardTemplate) => {
    setTemplateId(tpl.id);
    setAccentColor(tpl.accent);
    setTextColor(tpl.textColor);
    setPresetCaption(tpl.theme);
    setHasDownloaded(false);
  };

  const handlePresetChange = (nextPresetId: string) => {
    const nextPreset = GIFT_PRESETS.find((item) => item.id === nextPresetId);
    if (!nextPreset) return;
    setPresetId(nextPreset.id);
    setRecipient(nextPreset.recipient);
    const presetTemplate = CARD_TEMPLATES.find((item) => item.id === nextPreset.templateId);
    if (presetTemplate) handleSelectTemplate(presetTemplate);
    setPresetCaption(nextPreset.caption);
  };

  const clearUploadedImage = () => {
    if (uploadedImageUrlRef.current) {
      URL.revokeObjectURL(uploadedImageUrlRef.current);
      uploadedImageUrlRef.current = null;
    }
    setUploadedImageName('');
  };

  const handleWallpaperDevice = (device: 'PC' | 'Android') => {
    const firstWallpaper = WALLPAPER_ITEMS.find((item) => item.deviceType === device);
    clearUploadedImage();
    setWallpaperDevice(device);
    setBackgroundSource(firstWallpaper?.imagePath ?? '');
    setIsBackgroundLoading(Boolean(firstWallpaper));
    setImageStatus('');
  };

  const handleWallpaperSelection = (imagePath: string) => {
    clearUploadedImage();
    setBackgroundSource(imagePath);
    setIsBackgroundLoading(Boolean(imagePath));
    setImageStatus('');
  };

  const handlePersonalImage = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageStatus('Choose an image file to use as your card background.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setImageStatus('Choose an image smaller than 20 MB.');
      return;
    }
    clearUploadedImage();
    const imageUrl = URL.createObjectURL(file);
    uploadedImageUrlRef.current = imageUrl;
    setUploadedImageName(file.name);
    setBackgroundSource(imageUrl);
    setIsBackgroundLoading(true);
    setImageStatus('');
    setExportStatus(null);
    setHasDownloaded(false);
  };

  const handleDownloadPng = () => {
    try {
      if (!canvasRef.current) {
        throw new Error('The card preview is not ready.');
      }
      const url = canvasRef.current.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `ratnos-card-${template.id}-${previewSide}.png`;
      a.click();
      setExportStatus(`Downloaded ${previewSide} PNG (${template.width}×${template.height})`);
      setHasDownloaded(true);
    } catch (error) {
      console.error('Unable to export the greeting card as PNG.', error);
      setExportStatus('PNG export failed. Please try again.');
    }
  };

  const handleDownloadPdf = async () => {
    try {
      if (!canvasRef.current) {
        throw new Error('The card preview is not ready.');
      }
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob((image) => resolve(image), 'image/jpeg', 0.94)
      );
      if (!blob) {
        throw new Error('The browser could not encode the card preview.');
      }
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const pdfBlob = createSinglePagePdfFromJpeg(bytes, template.width, template.height);
      if (pdfRevokeTimerRef.current !== null) window.clearTimeout(pdfRevokeTimerRef.current);
      if (pdfObjectUrlRef.current) URL.revokeObjectURL(pdfObjectUrlRef.current);
      const url = URL.createObjectURL(pdfBlob);
      pdfObjectUrlRef.current = url;
      const a = document.createElement('a');
      a.href = url;
      a.download = `ratnos-card-${template.id}-${previewSide}.pdf`;
      a.click();
      pdfRevokeTimerRef.current = window.setTimeout(() => {
        URL.revokeObjectURL(url);
        pdfObjectUrlRef.current = null;
        pdfRevokeTimerRef.current = null;
      }, 4000);
      setExportStatus(`Downloaded ${previewSide} PDF (${template.width}×${template.height})`);
      setHasDownloaded(true);
    } catch (error) {
      console.error('Unable to export the greeting card as PDF.', error);
      setExportStatus('PDF export failed. Please try again.');
    }
  };

  const libraryWallpaperSelected = availableWallpapers.some((item) => item.imagePath === backgroundSource);
  const cardSide = isFoldable ? previewSide : 'front';

  return (
    <section className="portal-view" aria-label="Greeting Card Creator">
      <button type="button" className="back-to-castle-btn" onClick={onBack}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M10.828 12 15.778 16.95l-1.414 1.414L8 12l6.364-6.364 1.414 1.414z" />
        </svg>
        {backLabel}
      </button>

      <div className="portal-chamber-panel">
        <span className="chamber-eyebrow">12 Original Designs • 8 Portrait + 4 Square</span>
        <h1 className="chamber-heading">GREETING CARD CREATOR</h1>
        <p className="chamber-intro">
          Personalise a keepsake card with your own message and download it as a high-resolution PNG
          or PDF.
        </p>

        <div className="card-creator-layout">
          <div className="card-creator-preview-col">
            <div className="card-preview-side-switch" role="group" aria-label="Card preview side">
              <button
                type="button"
                className={cardSide === 'front' ? 'is-selected' : ''}
                aria-pressed={cardSide === 'front'}
                onClick={() => setPreviewSide('front')}
              >
                Front side
              </button>
              {isFoldable && (
                <button
                  type="button"
                  className={cardSide === 'inside' ? 'is-selected' : ''}
                  aria-pressed={cardSide === 'inside'}
                  onClick={() => setPreviewSide('inside')}
                >
                  Inside message
                </button>
              )}
            </div>
            <canvas
              ref={canvasRef}
              className="card-creator-canvas"
              aria-label={`Live greeting card ${cardSide} preview`}
            />
            <div className="card-export-actions">
              <button
                type="button"
                className="chamber-action-btn chamber-action-btn--gold"
                onClick={handleDownloadPng}
                disabled={isBackgroundLoading}
              >
                Download {cardSide} PNG
              </button>
              <button
                type="button"
                className="chamber-action-btn"
                onClick={() => void handleDownloadPdf()}
                disabled={isBackgroundLoading}
              >
                Download {cardSide} PDF
              </button>
            </div>
            {exportStatus && <p className="card-export-status">{exportStatus}</p>}
            {hasDownloaded && onBackToFarewell && (
              <button type="button" className="farewell-button" onClick={onBackToFarewell}>
                Return to Farewell
              </button>
            )}
          </div>

          <div className="card-creator-controls">
            <label className="creator-field">
              <span>Who or what is this little gift for?</span>
              <select value={presetId} onChange={(event) => handlePresetChange(event.target.value)}>
                {GIFT_PRESETS.map((preset) => (
                  <option value={preset.id} key={preset.id}>{preset.label}</option>
                ))}
              </select>
              <small>The selection suggests a matching card style. You can change the design below.</small>
            </label>

            <section className="creator-field wallpaper-picker" aria-label="Card wallpaper">
              <span>Choose a card background</span>
              <div className="wallpaper-device-switch" role="group" aria-label="Wallpaper device">
                <button type="button" className={wallpaperDevice === 'PC' ? 'is-selected' : ''} aria-pressed={wallpaperDevice === 'PC'} onClick={() => handleWallpaperDevice('PC')}>
                  Desktop / PC
                </button>
                <button type="button" className={wallpaperDevice === 'Android' ? 'is-selected' : ''} aria-pressed={wallpaperDevice === 'Android'} onClick={() => handleWallpaperDevice('Android')}>
                  Android
                </button>
              </div>
              <label className="creator-field">
                <span>{wallpaperDevice} wallpapers</span>
                <select
                  value={libraryWallpaperSelected ? backgroundSource : ''}
                  onChange={(event) => handleWallpaperSelection(event.target.value)}
                >
                  <option value="">Select a wallpaper</option>
                  {availableWallpapers.map((item) => (
                    <option value={item.imagePath} key={item.id}>
                      {item.title} · {item.resolution}
                    </option>
                  ))}
                </select>
              </label>
              <label className="creator-field">
                <span>Upload your own image</span>
                <input
                  type="file"
                  accept="image/*"
                  aria-label="Upload a personal card background"
                  onChange={(event) => handlePersonalImage(event.currentTarget.files?.[0])}
                />
              </label>
              {uploadedImageName && <small className="creator-image-note">Using your image: {uploadedImageName}. It stays on this device.</small>}
              <button type="button" className="game-chip-btn" onClick={() => { clearUploadedImage(); setBackgroundSource(''); setIsBackgroundLoading(false); setImageStatus(''); }}>
                Use template background
              </button>
              {(imageStatus || isBackgroundLoading) && (
                <p className="card-export-status" role="status">
                  {imageStatus || 'Preparing the image preview…'}
                </p>
              )}
              {backgroundSource && (
                <div className="creator-crop-controls">
                  <label className="creator-range-field">
                    <span>Image zoom <output>{backgroundScale.toFixed(1)}×</output></span>
                    <input type="range" min="1" max="2.5" step="0.05" value={backgroundScale} onChange={(event) => setBackgroundScale(Number(event.target.value))} />
                  </label>
                  <label className="creator-range-field">
                    <span>Crop left / right <output>{backgroundPositionX}%</output></span>
                    <input type="range" min="0" max="100" value={backgroundPositionX} onChange={(event) => setBackgroundPositionX(Number(event.target.value))} />
                  </label>
                  <label className="creator-range-field">
                    <span>Crop top / bottom <output>{backgroundPositionY}%</output></span>
                    <input type="range" min="0" max="100" value={backgroundPositionY} onChange={(event) => setBackgroundPositionY(Number(event.target.value))} />
                  </label>
                </div>
              )}
            </section>

            <label className="creator-field">
              <span>Choose Design (12 Templates)</span>
              <div className="template-picker-grid">
                {CARD_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className={`template-chip ${tpl.id === templateId ? 'template-chip--active' : ''}`}
                    style={{ background: `linear-gradient(135deg, ${tpl.bgTop}, ${tpl.bgMid})` }}
                    onClick={() => handleSelectTemplate(tpl)}
                    title={`${tpl.name} (${tpl.format})`}
                  >
                    <strong>{tpl.name}</strong>
                    <small>
                      {tpl.theme} • {tpl.format === 'portrait' ? '1080×1350' : '1080×1080'}
                    </small>
                  </button>
                ))}
              </div>
            </label>

            <div className="creator-row-two">
              <label className="creator-field">
                <span>Recipient</span>
                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  maxLength={40}
                />
              </label>
              <label className="creator-field">
                <span>From</span>
                <input
                  type="text"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  maxLength={40}
                />
              </label>
            </div>

            <label className="creator-field">
              <span>Personal Message</span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={280}
              />
            </label>

            <label className="creator-field">
              <span>Optional recipient address or dedication</span>
              <input
                type="text"
                value={dedication}
                onChange={(event) => setDedication(event.target.value)}
                maxLength={80}
                placeholder="Printed on the card only"
              />
              <small>This is printed on your design; it is not used for mailing or collected.</small>
            </label>

            <label className="creator-foldable-toggle">
              <input
                type="checkbox"
                checked={isFoldable}
                onChange={(event) => {
                  const enabled = event.currentTarget.checked;
                  setIsFoldable(enabled);
                  setPreviewSide(enabled ? 'inside' : 'front');
                }}
              />
              <span>Add an optional foldable inside message</span>
            </label>
            {isFoldable && (
              <label className="creator-field">
                <span>Inside message</span>
                <textarea
                  rows={3}
                  value={insideMessage}
                  onChange={(event) => setInsideMessage(event.target.value)}
                  maxLength={280}
                />
              </label>
            )}

            <div className="creator-row-two">
              <label className="creator-field">
                <span>Font Style</span>
                <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                  {FONT_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="creator-field">
                <span>Text Alignment</span>
                <div className="align-btn-row">
                  {(['left', 'center', 'right'] as CanvasTextAlign[]).map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={`game-chip-btn ${align === val ? 'game-chip-btn--on' : ''}`}
                      onClick={() => {
                        setAlign(val);
                        setTextPositionX(val === 'left' ? 16 : val === 'right' ? 84 : 50);
                      }}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="creator-range-grid">
              <label className="creator-range-field">
                <span>Font size <output>{fontSize}px</output></span>
                <input type="range" min="24" max="48" value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))} />
              </label>
              <label className="creator-range-field">
                <span>Text position left / right <output>{textPositionX}%</output></span>
                <input type="range" min="12" max="88" value={textPositionX} onChange={(event) => setTextPositionX(Number(event.target.value))} />
              </label>
              <label className="creator-range-field">
                <span>Text position up / down <output>{textPositionY}%</output></span>
                <input type="range" min="35" max="65" value={textPositionY} onChange={(event) => setTextPositionY(Number(event.target.value))} />
              </label>
            </div>

            <div className="creator-row-two">
              <label className="creator-field">
                <span>Accent Color</span>
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                />
              </label>
              <label className="creator-field">
                <span>Text Color</span>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
