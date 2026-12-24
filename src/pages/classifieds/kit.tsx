import type { ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Badge } from '@/components/feedback/Feedback';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { formatDate } from '@/utilities/format';
import { useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { LandingFrame } from '../landing/kit';
import { adImage, favourites, toggleFavourite, type Ad } from './data';

export const AdsFrame = ({ children }: { children: ReactNode }) => <LandingFrame brand={{ name: 'Your classifieds', icon: 'megaphone' }} links={[{ id: 'all', label: 'All ads', href: '/classifieds' }, { id: 'admin', label: 'Manage ads', href: '/classifieds/manage' }]} footer={[{ title: 'Contact', links: [['support@yourdomain.com', 'mailto:support@yourdomain.com']] }]}>{children}</LandingFrame>;

/** The ad as buyers see it. Used on the public page and in the admin preview. */
export function AdView({ ad }: { ad: Ad }) {
  const image = adImage(ad);
  return (
    <div>
      <img src={image.src} alt={image.alt} className="aspect-video w-full rounded-card object-cover" />
      <div className="mt-5 flex flex-wrap items-start justify-between gap-3"><h2 className="text-2xl font-bold text-balance text-fg">{ad.title}</h2><p className="text-2xl font-bold text-fg">{inr(ad.price)}</p></div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-fg-muted"><Badge tone="info">{ad.condition}</Badge><Badge tone="secondary">{ad.category}</Badge><span className="flex items-center gap-1"><Icon name="map-pin" size={14} />{ad.place}</span><span>{formatDate(new Date(ad.created))}</span></div>
      <p className="mt-5 leading-relaxed break-words whitespace-pre-line text-fg">{ad.description}</p>
      <p className="mt-4 text-sm text-fg-muted">Offered by {ad.seller}</p>
    </div>
  );
}

export function HeartButton({ ad, className, label }: { ad: Ad; className?: string; label?: boolean }) {
  const on = useStore(favourites).includes(ad.id);
  return <Button size={label ? 'md' : 'sm'} variant="outline" tone={on ? 'danger' : 'secondary'} icon="heart" iconOnly={!label} aria-pressed={on} aria-label={`${on ? 'Remove from' : 'Add to'} favourites: ${ad.title}`} onClick={() => toggleFavourite(ad.id)} className={cn(on && '[&_svg]:fill-current', className)}>{on ? 'In your favourites' : 'Add to favourites'}</Button>;
}
