import { useEffect, useRef, useState } from 'react';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface MediaPlayerProps {
  kind: 'video' | 'audio';
  src: string;
  title: string;
  /** Second line of the audio player, or a caption above the video. */
  subtitle?: string;
  /** Picture shown before the video starts, or the audio cover. */
  poster?: string;
  /** WebVTT captions. */
  captions?: { src: string; label: string; lang: string };
  loop?: boolean;
  className?: string;
  /** Previous and next buttons for a playlist. */
  onPrevious?: () => void;
  onNext?: () => void;
  /** Called at the end; use it to start the next track. */
  onEnded?: () => void;
  /** Start as soon as a new source loads (after the user has pressed play once). */
  autoPlay?: boolean;
}

const SPEEDS = [0.5, 1, 1.25, 1.5, 2];
export const clock = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

/** Audio or video player with its own keyboard-friendly controls: play, seek, volume, speed and full screen. */
export function MediaPlayer({ kind, src, title, subtitle, poster, captions, loop, className, onPrevious, onNext, onEnded, autoPlay }: MediaPlayerProps) {
  const media = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [failed, setFailed] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => {
    setTime(0);
    setFailed(false);
  }, [src]);
  useEffect(() => {
    if (!media.current) return;
    media.current.volume = volume;
    media.current.muted = muted;
    media.current.playbackRate = speed;
  }, [volume, muted, speed, src]);
  useEffect(() => {
    const onFull = () => setFull(!!document.fullscreenElement && document.fullscreenElement === box.current);
    document.addEventListener('fullscreenchange', onFull);
    return () => document.removeEventListener('fullscreenchange', onFull);
  }, []);

  // play() rejects when the browser blocks it or the file cannot be decoded; onError shows the message.
  const toggle = () => (media.current?.paused ? void media.current.play().catch(() => setPlaying(false)) : media.current?.pause());
  const seek = (t: number) => {
    if (!media.current) return;
    media.current.currentTime = Math.min(Math.max(0, t), duration || 0);
    setTime(media.current.currentTime);
  };
  const fullscreen = () => (document.fullscreenElement ? void document.exitFullscreen() : void box.current?.requestFullscreen?.());

  const props = {
    ref: media,
    src,
    loop,
    autoPlay,
    preload: 'metadata' as const,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onTimeUpdate: () => setTime(media.current?.currentTime ?? 0),
    onLoadedMetadata: () => setDuration(media.current?.duration ?? 0),
    onDurationChange: () => setDuration(media.current?.duration ?? 0),
    onError: () => setFailed(true),
    onEnded,
  };
  const track = captions && <track kind="captions" src={captions.src} srcLang={captions.lang} label={captions.label} default />;
  const icon = 'grid size-9 shrink-0 place-items-center rounded-full text-fg-muted transition hover:bg-surface-muted hover:text-fg disabled:opacity-40';
  const range = 'h-1.5 min-w-0 cursor-pointer appearance-none rounded-full accent-primary';
  const fill = (part: number) => ({ background: `linear-gradient(to right, var(--color-primary) ${part * 100}%, var(--color-border) ${part * 100}%)` });

  const controls = (
    <div dir="ltr" className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
      {onPrevious && (
        <button type="button" className={icon} aria-label="Previous" onClick={onPrevious}>
          <Icon name="skip-back" size={16} />
        </button>
      )}
      <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={toggle} disabled={failed} className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-on-primary transition hover:brightness-110 disabled:opacity-40">
        <Icon name={playing ? 'pause' : 'play'} size={18} />
      </button>
      {onNext && (
        <button type="button" className={icon} aria-label="Next" onClick={onNext}>
          <Icon name="skip-forward" size={16} />
        </button>
      )}
      <span className="text-xs tabular-nums text-fg-muted">{clock(time)}</span>
      <input type="range" aria-label="Seek" aria-valuetext={`${clock(time)} of ${clock(duration)}`} min={0} max={duration || 1} step={0.1} value={Math.min(time, duration || 1)} disabled={!duration} onChange={(e) => seek(Number(e.target.value))} className={cn(range, 'flex-1 basis-24')} style={fill(duration ? time / duration : 0)} />
      <span className="text-xs tabular-nums text-fg-muted">{clock(duration)}</span>
      <button type="button" className={icon} aria-label={muted || !volume ? 'Unmute' : 'Mute'} onClick={() => (volume ? setMuted(!muted) : setVolume(0.5))}>
        <Icon name={muted || !volume ? 'volume-x' : volume < 0.5 ? 'volume-1' : 'volume-2'} size={18} />
      </button>
      <input type="range" aria-label="Volume" min={0} max={1} step={0.05} value={muted ? 0 : volume} onChange={(e) => { setVolume(Number(e.target.value)); setMuted(false); }} className={cn(range, 'w-16 max-sm:hidden')} style={fill(muted ? 0 : volume)} />
      <Dropdown
        placement="top-end"
        items={SPEEDS.map((s) => ({ id: String(s), label: `${s}×`, icon: s === speed ? 'check' : undefined, onSelect: () => setSpeed(s) }))}
        trigger={(p) => (
          <button type="button" {...p} aria-label={`Playback speed, ${speed} times`} className={cn(icon, 'w-auto min-w-9 px-2 text-xs font-semibold')}>
            {speed}×
          </button>
        )}
      />
      {kind === 'video' && (
        <button type="button" className={icon} aria-label={full ? 'Leave full screen' : 'Full screen'} onClick={fullscreen}>
          <Icon name={full ? 'fullscreen-exit' : 'fullscreen'} size={16} />
        </button>
      )}
    </div>
  );
  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input, [role=menu]')) return;
    const k = e.key.toLowerCase();
    if (k === 'k' || (k === ' ' && !(e.target as HTMLElement).closest('button'))) toggle();
    else if (k === 'j' || k === 'arrowleft') seek(time - 5);
    else if (k === 'l' || k === 'arrowright') seek(time + 5);
    else if (k === 'm') setMuted(!muted);
    else if (k === 'f' && kind === 'video') fullscreen();
    else return;
    e.preventDefault();
  };
  const error = failed && (
    <p role="alert" className="text-sm text-danger-soft-fg">
      This file cannot be played. Check the address and the format.
    </p>
  );

  if (kind === 'audio')
    return (
      <div role="group" aria-label={`Audio player: ${title}`} onKeyDown={onKeyDown} className={cn('flex flex-wrap items-center gap-4 rounded-card border border-border bg-surface p-4', className)}>
        <audio {...props}>{track}</audio>
        {poster ? <img src={poster} alt="" className="size-16 rounded-control object-cover" /> : <span className="grid size-16 place-items-center rounded-control bg-primary-soft text-primary-soft-fg"><Icon name="music" size={26} /></span>}
        <div className="min-w-0 flex-1 basis-60">
          <p className="truncate font-medium text-fg">{title}</p>
          {subtitle && <p className="mb-1 truncate text-sm text-fg-muted">{subtitle}</p>}
          {controls}
          {error}
        </div>
      </div>
    );
  return (
    <div ref={box} role="group" aria-label={`Video player: ${title}`} onKeyDown={onKeyDown} className={cn('flex flex-col overflow-hidden rounded-card border border-border bg-surface', className)}>
      <div className={cn('relative bg-surface-muted', full ? 'min-h-0 flex-1' : 'aspect-video')}>
        <video {...props} poster={poster} playsInline onClick={toggle} className="size-full object-contain">
          {track}
        </video>
        {!playing && !failed && (
          <button type="button" tabIndex={-1} aria-hidden="true" onClick={toggle} className="absolute inset-0 grid place-items-center">
            <span className="grid size-16 place-items-center rounded-full bg-primary text-on-primary shadow-popover">
              <Icon name="play" size={28} />
            </span>
          </button>
        )}
      </div>
      <div className="p-3">
        <p className="mb-1 flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-medium text-fg">{title}</span>
          <span className="text-fg-muted">{subtitle}</span>
        </p>
        {controls}
        {error}
      </div>
    </div>
  );
}
