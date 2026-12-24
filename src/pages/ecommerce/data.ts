/**
 * Sample e-commerce data (products, customers, orders, returns, payments)
 * with a small in-memory store, so a change on one page shows on the others.
 * Everything is generated from a fixed seed: the same data on every load.
 * Replace the store with your API.
 */
import { useSyncExternalStore } from 'react';
import { seeded } from '@/utilities/random';

/* ------------------------------------------------------------------ catalogue */

export interface Category {
  id: string;
  name: string;
  icon: string;
  tone: 'primary' | 'success' | 'warning' | 'info' | 'danger' | 'secondary';
  parent?: string;
  description: string;
}

export const CATEGORIES: Category[] = [
  { id: 'electronics', name: 'Electronics', icon: 'headphones', tone: 'primary', description: 'Audio, wearables, phones and accessories.' },
  { id: 'fashion', name: 'Fashion', icon: 'shirt', tone: 'danger', description: 'Ethnic and western wear for men and women.' },
  { id: 'footwear', name: 'Footwear', icon: 'shoe', tone: 'warning', description: 'Sneakers, sandals, formal and sports shoes.' },
  { id: 'home', name: 'Home and kitchen', icon: 'kitchen', tone: 'success', description: 'Cookware, appliances, decor and storage.' },
  { id: 'beauty', name: 'Beauty', icon: 'lipstick', tone: 'info', description: 'Skin care, hair care and fragrances.' },
  { id: 'grocery', name: 'Grocery', icon: 'grocery', tone: 'success', description: 'Staples, snacks, tea and coffee.' },
  { id: 'books', name: 'Books', icon: 'book', tone: 'secondary', description: 'Fiction, non-fiction and exam prep.' },
  { id: 'toys', name: 'Toys and baby', icon: 'toy-blocks', tone: 'warning', description: 'Learning toys, baby care and games.' },
];
export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]!;

export interface Brand {
  id: string;
  name: string;
  country: string;
  website: string;
  featured: boolean;
}
export const BRANDS: Brand[] = [
  ['soundwave', 'SoundWave', 'IN'],
  ['urbanloom', 'Urban Loom', 'IN'],
  ['strideon', 'StrideOn', 'IN'],
  ['kitchenkraft', 'KitchenKraft', 'IN'],
  ['glowveda', 'GlowVeda', 'IN'],
  ['farmfresh', 'FarmFresh', 'IN'],
  ['pagecraft', 'PageCraft Books', 'IN'],
  ['tinytots', 'TinyTots', 'IN'],
  ['voltix', 'Voltix', 'SG'],
  ['nordhaus', 'Nordhaus', 'DE'],
].map(([id, name, country], i) => ({ id: id!, name: name!, country: country!, website: 'https://yourdomain.com', featured: i % 3 === 0 }));
export const brandById = (id: string) => BRANDS.find((b) => b.id === id) ?? BRANDS[0]!;

export type ProductStatus = 'Active' | 'Draft' | 'Archived';
export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  mrp: number;
  cost: number;
  stock: number;
  reorder: number;
  sold: number;
  rating: number;
  reviews: number;
  status: ProductStatus;
  gst: number;
  hsn: string;
  warehouse: string;
  variants: string[];
  description: string;
  tags: string[];
}

const P: [string, string, string, number, number, string[]][] = [
  ['Wireless earbuds Pro X', 'electronics', 'soundwave', 2499, 4999, ['Black', 'White']],
  ['Over-ear headphones 450', 'electronics', 'soundwave', 1499, 3990, ['Black', 'Blue', 'Red']],
  ['Smart watch Fit 2', 'electronics', 'voltix', 3299, 6999, ['Black', 'Rose gold']],
  ['Power bank 20000 mAh', 'electronics', 'voltix', 1299, 2499, ['Black']],
  ['Bluetooth speaker Boom', 'electronics', 'soundwave', 1899, 3499, ['Black', 'Teal']],
  ['USB-C fast charger 33W', 'electronics', 'voltix', 799, 1499, ['White']],
  ['Cotton kurta, indigo block print', 'fashion', 'urbanloom', 1199, 1999, ['S', 'M', 'L', 'XL']],
  ['Silk blend saree, Banarasi', 'fashion', 'urbanloom', 3499, 6999, ['Maroon', 'Green']],
  ['Slim fit chinos', 'fashion', 'urbanloom', 1399, 2299, ['30', '32', '34', '36']],
  ['Linen shirt, white', 'fashion', 'urbanloom', 1599, 2499, ['M', 'L', 'XL']],
  ['Running shoes Glide', 'footwear', 'strideon', 2799, 4499, ['7', '8', '9', '10']],
  ['Leather kolhapuri chappal', 'footwear', 'strideon', 899, 1499, ['6', '7', '8', '9']],
  ['Canvas sneakers', 'footwear', 'strideon', 1299, 1999, ['7', '8', '9']],
  ['Pressure cooker 5 L', 'home', 'kitchenkraft', 2199, 3150, ['5 L']],
  ['Non-stick tawa 28 cm', 'home', 'kitchenkraft', 749, 1290, ['28 cm']],
  ['Mixer grinder 750 W', 'home', 'kitchenkraft', 3599, 5999, ['3 jars', '4 jars']],
  ['Steel water bottle 1 L', 'home', 'nordhaus', 499, 899, ['Silver', 'Black']],
  ['Cotton bedsheet, double', 'home', 'urbanloom', 1099, 1899, ['Blue', 'Beige']],
  ['Vitamin C face serum', 'beauty', 'glowveda', 549, 899, ['30 ml']],
  ['Kumkumadi night oil', 'beauty', 'glowveda', 799, 1299, ['15 ml']],
  ['Herbal hair oil', 'beauty', 'glowveda', 299, 450, ['200 ml']],
  ['Sunscreen SPF 50', 'beauty', 'glowveda', 449, 699, ['50 g']],
  ['Assam tea, 500 g', 'grocery', 'farmfresh', 349, 450, ['500 g']],
  ['Filter coffee powder, 500 g', 'grocery', 'farmfresh', 399, 520, ['500 g']],
  ['Cold-pressed groundnut oil, 1 L', 'grocery', 'farmfresh', 289, 350, ['1 L']],
  ['Basmati rice, 5 kg', 'grocery', 'farmfresh', 649, 799, ['5 kg']],
  ['Monsoon tales (paperback)', 'books', 'pagecraft', 299, 399, ['Paperback']],
  ['JEE physics practice book', 'books', 'pagecraft', 549, 699, ['Paperback']],
  ['Wooden stacking blocks', 'toys', 'tinytots', 699, 999, ['24 pieces']],
  ['Baby cotton muslin set', 'toys', 'tinytots', 599, 899, ['Pack of 3']],
];

const initialProducts: Product[] = P.map(([name, category, brand, price, mrp, variants], i) => {
  const r = seeded(100 + i);
  const stock = i === 3 ? 0 : i === 0 ? 4 : i === 14 ? 46 : Math.round(r() * 420) + (i % 4 === 0 ? 8 : 60);
  return {
    id: `p${String(i + 1).padStart(3, '0')}`,
    sku: `${category.slice(0, 2).toUpperCase()}-${1040 + i * 7}`,
    name,
    category,
    brand,
    price,
    mrp,
    cost: Math.round(price * (0.52 + r() * 0.15)),
    stock,
    reorder: 40,
    sold: Math.round(200 + r() * 2400),
    rating: Math.round((3.6 + r() * 1.35) * 10) / 10,
    reviews: Math.round(20 + r() * 900),
    status: i === 27 ? 'Draft' : i === 17 ? 'Archived' : 'Active',
    gst: category === 'grocery' || category === 'books' ? 5 : category === 'fashion' || category === 'footwear' ? 12 : 18,
    hsn: { electronics: '8518', fashion: '6211', footwear: '6403', home: '7323', beauty: '3304', grocery: '0902', books: '4901', toys: '9503' }[category] ?? '9999',
    warehouse: ['Bhiwandi', 'Gurugram', 'Hosur'][i % 3]!,
    variants,
    description: `${name} from ${brandById(brand).name}. Quality checked, with free delivery above ₹499 and 7-day easy returns.`,
    tags: [categoryById(category).name.toLowerCase(), i % 2 ? 'bestseller' : 'new arrival'],
  };
});

/* ------------------------------------------------------------------ customers */

export interface Address {
  id: string;
  label: string;
  line1: string;
  city: string;
  state: string;
  pin: string;
  isDefault?: boolean;
}
export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  group: string;
  orders: number;
  spent: number;
  joined: string;
  status: 'Active' | 'Blocked';
  addresses: Address[];
  marketing: boolean;
  notes?: string;
}

export const CUSTOMER_GROUPS = [
  { id: 'vip', name: 'VIP', description: 'Spent over ₹50,000 in the last 12 months.', discount: 10, tone: 'warning' as const },
  { id: 'loyal', name: 'Loyal', description: '5 or more orders.', discount: 5, tone: 'success' as const },
  { id: 'regular', name: 'Regular', description: 'Customers with 2 to 4 orders.', discount: 0, tone: 'primary' as const },
  { id: 'new', name: 'New', description: 'First order in the last 30 days.', discount: 0, tone: 'info' as const },
  { id: 'wholesale', name: 'Wholesale', description: 'Businesses buying in bulk with a GSTIN.', discount: 15, tone: 'secondary' as const },
];

const C: [string, string, string][] = [
  ['Aarav Mehta', 'Mumbai', 'Maharashtra'], ['Diya Sharma', 'New Delhi', 'Delhi'], ['Kabir Singh', 'Chandigarh', 'Punjab'], ['Saanvi Gupta', 'Lucknow', 'Uttar Pradesh'],
  ['Vihaan Reddy', 'Hyderabad', 'Telangana'], ['Ishita Banerjee', 'Kolkata', 'West Bengal'], ['Arjun Nair', 'Kochi', 'Kerala'], ['Meera Iyer', 'Chennai', 'Tamil Nadu'],
  ['Reyansh Patel', 'Ahmedabad', 'Gujarat'], ['Anika Joshi', 'Pune', 'Maharashtra'], ['Rohan Das', 'Bhubaneswar', 'Odisha'], ['Fatima Sheikh', 'Bhopal', 'Madhya Pradesh'],
  ['Gurpreet Kaur', 'Amritsar', 'Punjab'], ['Neel Kulkarni', 'Nagpur', 'Maharashtra'], ['Tara Menon', 'Bengaluru', 'Karnataka'], ['Yash Agarwal', 'Jaipur', 'Rajasthan'],
  ['Zoya Khan', 'Srinagar', 'Jammu and Kashmir'], ['Pranav Rao', 'Mysuru', 'Karnataka'], ['Lakshmi Pillai', 'Thiruvananthapuram', 'Kerala'], ['Harsh Vardhan', 'Patna', 'Bihar'],
  ['Nisha Thakur', 'Shimla', 'Himachal Pradesh'], ['Dev Malhotra', 'Gurugram', 'Haryana'], ['Riya Sen', 'Guwahati', 'Assam'], ['Om Prakash Traders', 'Surat', 'Gujarat'],
];

const initialCustomers: Customer[] = C.map(([name, city, state], i) => {
  const r = seeded(500 + i);
  const orders = i === 23 ? 42 : Math.round(1 + r() * 14);
  const spent = i === 23 ? 684000 : Math.round(orders * (900 + r() * 4200));
  const group = i === 23 ? 'wholesale' : spent > 50000 ? 'vip' : orders >= 5 ? 'loyal' : orders >= 2 ? 'regular' : 'new';
  const slug = name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/\.$/, '');
  return {
    id: `c${String(i + 1).padStart(3, '0')}`,
    name,
    email: `${slug}@yourdomain.com`,
    phone: '+91 9876XXXXXX',
    city,
    state,
    group,
    orders,
    spent,
    joined: `${(i * 3) % 27 + 1} ${['Jan', 'Mar', 'Apr', 'Jun', 'Aug', 'Sep', 'Nov'][i % 7]} ${2023 + (i % 4)}`,
    status: i === 11 ? 'Blocked' : 'Active',
    marketing: i % 3 !== 0,
    addresses: [
      { id: `${i}-a1`, label: 'Home', line1: `${12 + i}, ${['MG Road', 'Station Road', 'Park Street', 'Gandhi Nagar', 'Lake View Colony'][i % 5]}`, city, state, pin: String(400001 + i * 1371).slice(0, 6), isDefault: true },
      ...(i % 2 === 0 ? [{ id: `${i}-a2`, label: 'Office', line1: `Floor ${(i % 6) + 2}, Tech Park, Sector ${(i % 40) + 1}`, city, state, pin: String(400051 + i * 1371).slice(0, 6) }] : []),
    ],
  };
});

/* --------------------------------------------------------------------- orders */

export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Out for delivery', 'Delivered', 'Cancelled', 'Returned'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const PAYMENT_METHODS = ['UPI', 'Card', 'Net banking', 'Cash on delivery', 'Wallet', 'EMI'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded' | 'Failed';

export interface OrderLine {
  productId: string;
  name: string;
  variant: string;
  qty: number;
  price: number;
  gst: number;
}
export interface OrderEvent {
  status: string;
  at: string;
  note?: string;
}
export interface Order {
  id: string;
  number: string;
  customerId: string;
  date: string;
  /** For sorting: days before today. */
  daysAgo: number;
  lines: OrderLine[];
  shipping: number;
  discount: number;
  coupon?: string;
  status: OrderStatus;
  payment: PaymentMethod;
  paymentStatus: PaymentStatus;
  channel: 'Website' | 'App' | 'WhatsApp' | 'Marketplace';
  carrier: string;
  awb: string;
  history: OrderEvent[];
  note?: string;
}

const DAY = 86400000;
const TODAY = new Date(2026, 11, 16, 10, 30);
export const fmtDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDateTime = (d: Date) => `${fmtDate(d)}, ${d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`;
const CARRIERS = ['Delhivery', 'Blue Dart', 'Ekart', 'India Post', 'Shadowfax', 'DTDC'];

const initialOrders: Order[] = Array.from({ length: 64 }, (_, i) => {
  const r = seeded(900 + i);
  const daysAgo = Math.floor(i * 0.9 + r() * 1.5);
  const date = new Date(TODAY.getTime() - daysAgo * DAY - Math.floor(r() * 9) * 3600000);
  const n = 1 + Math.floor(r() * 3);
  const lines: OrderLine[] = Array.from({ length: n }, (_, k) => {
    const p = initialProducts[Math.floor(r() * initialProducts.length)]!;
    return { productId: p.id, name: p.name, variant: p.variants[k % p.variants.length]!, qty: 1 + Math.floor(r() * (p.category === 'grocery' ? 3 : 2)), price: p.price, gst: p.gst };
  });
  const status: OrderStatus =
    i === 5 || i === 31 ? 'Cancelled' : i === 9 || i === 40 ? 'Returned' : daysAgo <= 0 ? 'Pending' : daysAgo <= 1 ? 'Processing' : daysAgo <= 3 ? (i % 2 ? 'Shipped' : 'Out for delivery') : 'Delivered';
  const payment = PAYMENT_METHODS[[0, 0, 0, 1, 1, 2, 3, 3, 4, 5][Math.floor(r() * 10)]!]!;
  const sub = lines.reduce((a, l) => a + l.qty * l.price, 0);
  const paymentStatus: PaymentStatus = status === 'Returned' ? 'Refunded' : status === 'Cancelled' ? (payment === 'Cash on delivery' ? 'Failed' : 'Refunded') : payment === 'Cash on delivery' && status !== 'Delivered' ? 'Pending' : 'Paid';
  const steps: [OrderStatus | string, number][] = [['Order placed', 0], ['Payment confirmed', 0.02], ['Packed', 0.6], ['Shipped', 1.1], ['Out for delivery', 2.6], ['Delivered', 3.1]];
  const reach = { Pending: 1, Processing: 3, Shipped: 4, 'Out for delivery': 5, Delivered: 6, Cancelled: 2, Returned: 6 }[status];
  // Never later than now: recent orders have their steps squeezed into the time since they were placed.
  const stamp = (d: number, k: number) => new Date(Math.min(date.getTime() + d * DAY, TODAY.getTime() - (reach - 1 - k) * 2 * 3600000));
  const history: OrderEvent[] = steps.slice(0, reach).map(([s, d], k) => ({ status: s, at: fmtDateTime(stamp(d, k)) }));
  if (status === 'Cancelled') history.push({ status: 'Cancelled', at: fmtDateTime(new Date(date.getTime() + 0.2 * DAY)), note: 'Customer changed their mind.' });
  if (status === 'Returned') history.push({ status: 'Returned', at: fmtDateTime(new Date(date.getTime() + 6 * DAY)), note: 'Size did not fit. Refund sent to the original payment method.' });
  return {
    id: `o${String(i + 1).padStart(3, '0')}`,
    number: `CS-${48260 - i * 3}`,
    customerId: initialCustomers[Math.floor(r() * initialCustomers.length)]!.id,
    date: fmtDateTime(date),
    daysAgo,
    lines,
    shipping: sub >= 499 ? 0 : 49,
    discount: i % 5 === 0 ? Math.round(sub * 0.1) : 0,
    coupon: i % 5 === 0 ? 'WELCOME10' : undefined,
    status,
    payment,
    paymentStatus,
    channel: (['Website', 'Website', 'App', 'App', 'WhatsApp', 'Marketplace'] as const)[Math.floor(r() * 6)]!,
    carrier: CARRIERS[i % CARRIERS.length]!,
    awb: `${7812440 + i * 13}${String(i).padStart(2, '0')}`,
    history,
  };
});

/** Discount of each code for a subtotal; 0 when the order is too small. */
export const COUPONS: Record<string, (sub: number) => number> = {
  WELCOME10: (s) => Math.round(s * 0.1),
  FLAT200: (s) => (s >= 1499 ? 200 : 0),
  DIWALI25: (s) => Math.min(1000, Math.round(s * 0.25)),
};

/** Totals of an order: GST is included in prices, so it is worked out backwards. */
export function orderTotals(o: Pick<Order, 'lines' | 'shipping' | 'discount'>) {
  const subtotal = o.lines.reduce((a, l) => a + l.qty * l.price, 0);
  const gst = o.lines.reduce((a, l) => a + (l.qty * l.price * l.gst) / (100 + l.gst), 0);
  const total = subtotal - o.discount + o.shipping;
  return { subtotal, gst: Math.round(gst * 100) / 100, total, items: o.lines.reduce((a, l) => a + l.qty, 0) };
}

/* ------------------------------------------------------------ returns, refunds */

export type ReturnStatus = 'Requested' | 'Approved' | 'Picked up' | 'Received' | 'Refunded' | 'Rejected';
export interface ReturnRequest {
  id: string;
  orderId: string;
  productName: string;
  reason: string;
  requested: string;
  status: ReturnStatus;
  amount: number;
  resolution: 'Refund' | 'Exchange';
}
const REASONS = ['Size does not fit', 'Damaged in transit', 'Wrong item delivered', 'Quality not as expected', 'Changed my mind', 'Missing parts'];
const RET_STATUS: ReturnStatus[] = ['Requested', 'Requested', 'Approved', 'Picked up', 'Received', 'Refunded', 'Refunded', 'Rejected'];
const initialReturns: ReturnRequest[] = initialOrders
  .filter((_, i) => i % 6 === 2 || i === 9 || i === 40)
  .map((o, k) => ({
    id: `r${k + 1}`,
    orderId: o.id,
    productName: o.lines[0]!.name,
    reason: REASONS[k % REASONS.length]!,
    requested: o.date.split(',')[0]!,
    status: RET_STATUS[k % RET_STATUS.length]!,
    amount: o.lines[0]!.price * o.lines[0]!.qty,
    resolution: k % 4 === 3 ? 'Exchange' : 'Refund',
  }));

export interface Refund {
  id: string;
  orderId: string;
  amount: number;
  method: PaymentMethod;
  reason: string;
  status: 'Pending' | 'Processing' | 'Completed' | 'Failed';
  date: string;
  reference: string;
}
const initialRefunds: Refund[] = initialOrders
  .filter((o) => o.paymentStatus === 'Refunded' || o.id === 'o013' || o.id === 'o021')
  .map((o, k) => ({
    id: `rf${k + 1}`,
    orderId: o.id,
    amount: orderTotals(o).total,
    method: o.payment,
    reason: o.status === 'Cancelled' ? 'Order cancelled' : o.status === 'Returned' ? 'Item returned' : 'Partial refund for late delivery',
    status: (['Completed', 'Completed', 'Processing', 'Pending', 'Failed'] as const)[k % 5]!,
    date: o.date.split(',')[0]!,
    reference: `RFND${20261200 + k * 37}`,
  }));

/* ----------------------------------------------------------------------- store */

let state = { products: initialProducts, customers: initialCustomers, orders: initialOrders, returns: initialReturns, refunds: initialRefunds };
type State = typeof state;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
const nextId = (prefix: string, list: { id: string }[]) => `${prefix}${String(list.length + 101).padStart(3, '0')}`;

export const shop = {
  saveProduct(p: Product) {
    const exists = state.products.some((x) => x.id === p.id);
    set({ products: exists ? state.products.map((x) => (x.id === p.id ? p : x)) : [p, ...state.products] });
  },
  newProductId: () => nextId('p', state.products),
  updateProducts(ids: string[], patch: Partial<Product>) {
    set({ products: state.products.map((p) => (ids.includes(p.id) ? { ...p, ...patch } : p)) });
  },
  adjustStock(id: string, delta: number) {
    set({ products: state.products.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p)) });
  },
  removeProducts(ids: string[]) {
    set({ products: state.products.filter((p) => !ids.includes(p.id)) });
  },
  saveCustomer(c: Customer) {
    const exists = state.customers.some((x) => x.id === c.id);
    set({ customers: exists ? state.customers.map((x) => (x.id === c.id ? c : x)) : [c, ...state.customers] });
  },
  newCustomerId: () => nextId('c', state.customers),
  removeCustomers(ids: string[]) {
    set({ customers: state.customers.filter((c) => !ids.includes(c.id)) });
  },
  saveOrder(o: Order) {
    const exists = state.orders.some((x) => x.id === o.id);
    set({ orders: exists ? state.orders.map((x) => (x.id === o.id ? o : x)) : [o, ...state.orders] });
  },
  newOrder(): Pick<Order, 'id' | 'number' | 'date'> {
    const top = Math.max(...state.orders.map((o) => Number(o.number.slice(3))));
    return { id: nextId('o', state.orders), number: `CS-${top + 1}`, date: fmtDateTime(new Date()) };
  },
  setOrderStatus(ids: string[], status: OrderStatus, note?: string) {
    set({
      orders: state.orders.map((o) => (ids.includes(o.id) ? { ...o, status, history: [...o.history, { status, at: fmtDateTime(new Date()), note }] } : o)),
    });
  },
  setReturnStatus(id: string, status: ReturnStatus) {
    set({ returns: state.returns.map((r) => (r.id === id ? { ...r, status } : r)) });
  },
  setRefundStatus(id: string, status: Refund['status']) {
    set({ refunds: state.refunds.map((r) => (r.id === id ? { ...r, status } : r)) });
  },
  addRefund(r: Omit<Refund, 'id'>) {
    set({ refunds: [{ ...r, id: `rf${state.refunds.length + 100}` }, ...state.refunds] });
  },
};

const sel = <K extends keyof State>(k: K) => () => state[k];
export const useProducts = () => useSyncExternalStore(subscribe, sel('products'));
export const useCustomers = () => useSyncExternalStore(subscribe, sel('customers'));
export const useOrders = () => useSyncExternalStore(subscribe, sel('orders'));
export const useReturns = () => useSyncExternalStore(subscribe, sel('returns'));
export const useRefunds = () => useSyncExternalStore(subscribe, sel('refunds'));

export const getProduct = (id: string | null) => state.products.find((p) => p.id === id);
export const getCustomer = (id: string | null) => state.customers.find((c) => c.id === id);
export const getOrder = (id: string | null) => state.orders.find((o) => o.id === id);

export const stockLevel = (p: Pick<Product, 'stock' | 'reorder'>): { label: string; tone: 'success' | 'warning' | 'danger' } =>
  p.stock === 0 ? { label: 'Out of stock', tone: 'danger' } : p.stock <= p.reorder ? { label: 'Low stock', tone: 'warning' } : { label: 'In stock', tone: 'success' };

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala',
  'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];
/** The seller's home state, used to split GST into CGST + SGST or IGST. */
export const SELLER_STATE = 'Karnataka';
