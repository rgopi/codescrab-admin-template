import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { buttonClass } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { EmptyState } from '@/components/feedback/Feedback';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { newId, useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { adEnquiries, adImage, ads, NO_AD_FILTERS, patchAd, searchAds, statusOf } from './data';
import { AdsFrame, AdView, HeartButton } from './kit';

export default function AdPage() {
  const { id } = useParams();
  const all = useStore(ads);
  const ad = all.find((a) => a.id === id && statusOf(a) === 'Active');
  useEffect(() => {
    const a = ads.get().find((x) => x.id === id);
    if (a && statusOf(a) === 'Active') patchAd(a.id, { views: a.views + 1 });
  }, [id]);
  if (!ad) return <AdsFrame><div className="px-4 py-20"><EmptyState heading="h1" icon="megaphone" title="This ad is not available" description="It may be sold, expired or still waiting for approval." actions={<Link to="/classifieds" className={buttonClass()}>All ads</Link>} /></div></AdsFrame>;
  const more = searchAds(all, { ...NO_AD_FILTERS, category: ad.category }).filter((a) => a !== ad).slice(0, 3);
  return (
    <AdsFrame>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="sr-only">{ad.title}</h1>
        <Link to="/classifieds" className="text-sm text-link hover:underline">All ads</Link>
        <div className="mt-4 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <AdView ad={ad} />
          <aside aria-label="Contact the seller" className="grid gap-4"><HeartButton ad={ad} label /><Card title="Ask the seller"><EnquiryForm key={ad.id} message={`Is "${ad.title}" still available?`} onSend={async (e) => { await new Promise((r) => setTimeout(r, 600)); adEnquiries.set((l) => [{ ...e, id: newId('ae'), adId: ad.id, at: new Date().toISOString() }, ...l]); }} /></Card><p className="text-sm text-fg-muted">Meet in a public place and never pay before you have seen the item.</p></aside>
        </div>
        {more.length > 0 && <section aria-labelledby="more" className="mt-14"><h2 id="more" className="mb-5 text-xl font-bold text-fg">More in {ad.category.toLowerCase()}</h2><ul className="grid gap-5 sm:grid-cols-3">{more.map((a) => <li key={a.id} className="relative overflow-hidden rounded-card border border-border"><img src={adImage(a).src} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" /><div className="p-4"><Link to={`/classifieds/ad/${a.id}`} className="font-medium text-fg after:absolute after:inset-0 hover:text-link">{a.title}</Link><p className="font-bold">{inr(a.price)}</p></div></li>)}</ul></section>}
      </div>
    </AdsFrame>
  );
}
