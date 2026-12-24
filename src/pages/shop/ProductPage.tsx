import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { RatingSummary, ratingStats, ReviewCard } from '@/components/data/Reviews';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { brandById, categoryById, stockLevel, useProducts, type Product } from '../ecommerce/data';
import { REVIEWS } from '../ecommerce/products/reviews';
import { InfoList, Price, ProductImage } from '../ecommerce/shared';
import { productIdOf } from './cart';
import { ProductCard, QtyPicker, ShopFrame, useAddToCart, WishButton } from './kit';

function Details({ product: p }: { product: Product }) {
  const products = useProducts();
  const add = useAddToCart();
  const navigate = useNavigate();
  const [variant, setVariant] = useState(p.variants[0]!);
  const [qty, setQty] = useState(1);
  const category = categoryById(p.category);
  const own = REVIEWS.filter((r) => r.productId === p.id && r.status === 'Published');
  const reviews = own.length ? own : REVIEWS.filter((r) => r.productId === '*' && r.status === 'Published');
  const more = products.filter((x) => x.category === p.category && x.id !== p.id && x.status === 'Active').slice(0, 4);
  const level = stockLevel(p);
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-fg-muted">
        <Link to="/shop" className="hover:underline">Shop</Link> / <Link to={`/shop?category=${p.category}`} className="hover:underline">{category.name}</Link> / <span aria-current="page">{p.name}</span>
      </nav>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2">
        <ProductImage product={p} size="xl" />
        <div>
          <p className="text-sm text-fg-muted">{brandById(p.brand).name}</p>
          <h1 className="mt-1 text-2xl font-bold text-balance text-fg sm:text-3xl">{p.name}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-fg-muted"><Icon name="star" size={15} className="text-warning" />{p.rating}, {p.reviews.toLocaleString('en-IN')} ratings</p>
          <Price price={p.price} mrp={p.mrp} className="mt-4 text-2xl" />
          <p className="mt-1 text-xs text-fg-muted">Includes GST</p>
          <p className="mt-4 text-fg-muted">{p.description}</p>
          <fieldset className="mt-6">
            <legend className="mb-2 text-sm font-medium text-fg">Option</legend>
            <div className="flex flex-wrap gap-2">
              {p.variants.map((v) => (
                <label key={v} className={cn('cursor-pointer rounded-control border px-3.5 py-2 text-sm has-focus-visible:ring-2 has-focus-visible:ring-ring', v === variant ? 'border-primary bg-primary-soft font-medium text-primary-soft-fg' : 'border-border text-fg hover:border-border-strong')}>
                  <input type="radio" name="variant" className="sr-only" checked={v === variant} onChange={() => setVariant(v)} />
                  {v}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QtyPicker name={p.name} value={qty} max={Math.max(1, Math.min(10, p.stock))} onChange={setQty} />
            <Badge tone={level.tone} dot>{level.label}</Badge>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" icon="cart-plus" disabled={!p.stock} onClick={() => add(p, variant, qty)}>Add to cart</Button>
            <Button size="lg" variant="outline" disabled={!p.stock} onClick={() => { add(p, variant, qty); navigate('/shop/cart'); }}>Buy now</Button>
            <WishButton product={p} className="size-11" />
          </div>
          <InfoList className="mt-8 border-t border-border pt-5" items={[['Delivery', '3 to 5 days, free from ₹499'], ['Returns', 'Within 7 days'], ['Product code', p.sku]]} />
        </div>
      </div>
      <section aria-labelledby="reviews" className="mt-14">
        <h2 id="reviews" className="mb-4 text-xl font-semibold text-fg">Reviews</h2>
        <RatingSummary stats={ratingStats(reviews)} />
        <div className="mt-6 grid gap-4 md:grid-cols-2">{reviews.slice(0, 4).map((r) => <ReviewCard key={r.id} review={r} />)}</div>
      </section>
      {more.length > 0 && (
        <section aria-labelledby="more" className="mt-14">
          <h2 id="more" className="mb-4 text-xl font-semibold text-fg">You may also like</h2>
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">{more.map((x) => <li key={x.id}><ProductCard product={x} /></li>)}</ul>
        </section>
      )}
    </>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const id = productIdOf(slug);
  const product = useProducts().find((p) => p.id === id && p.status === 'Active');
  return (
    <ShopFrame>
      {product ? <Details key={product.id} product={product} /> : <EmptyState heading="h1" icon="search" title="This product is not available" description="It may be sold out for good, or the link is wrong." actions={<Link to="/shop" className={buttonClass({})}>Back to the shop</Link>} />}
    </ShopFrame>
  );
}
