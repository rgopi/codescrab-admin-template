/** Sample product reviews. productId '*' means a generic review shown for any product. */
export type ReviewStatus = 'Published' | 'Pending' | 'Hidden';
export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
  status: ReviewStatus;
  reply?: string;
  helpful: number;
}

const RAW: [string, string, number, string, string, ReviewStatus][] = [
  ['p001', 'Aarav Mehta', 5, 'Great sound for the price', 'Bass is punchy and the case charges quickly. Calls are clear even outdoors.', 'Published'],
  ['p001', 'Tara Menon', 4, 'Comfortable fit', 'Fits well for long runs. Battery lasts about six hours for me.', 'Published'],
  ['p001', 'Yash Agarwal', 2, 'Left bud disconnects', 'The left earbud drops out sometimes. Hoping support can help.', 'Pending'],
  ['p007', 'Diya Sharma', 5, 'Beautiful print', 'The indigo colour is rich and the cotton is soft. Size chart was accurate.', 'Published'],
  ['p007', 'Meera Iyer', 4, 'Nice kurta', 'Good quality. Colour bled a little in the first wash, so wash it separately.', 'Published'],
  ['p011', 'Kabir Singh', 5, 'Light and cushioned', 'Used them for a 10K and they felt great. True to size.', 'Published'],
  ['p014', 'Saanvi Gupta', 5, 'Solid cooker', 'Heavy base, whistles on time. The gasket fits well.', 'Published'],
  ['p014', 'Rohan Das', 1, 'Arrived dented', 'The lid was dented on arrival. Requested a replacement.', 'Pending'],
  ['p019', 'Ishita Banerjee', 4, 'Brightens skin', 'Noticed a difference in two weeks. Slight tingle at first.', 'Published'],
  ['p023', 'Arjun Nair', 5, 'Strong morning tea', 'Proper malty Assam. Will buy again.', 'Published'],
  ['p016', 'Vihaan Reddy', 3, 'Loud but powerful', 'Grinds everything well, but it is quite noisy.', 'Published'],
  ['p003', 'Anika Joshi', 4, 'Good tracker', 'Step and sleep tracking are accurate. The strap could be softer.', 'Published'],
  ['p005', 'Neel Kulkarni', 1, 'Buy from my site instead', 'Visit my link for cheaper deals!!!', 'Hidden'],
  ['*', 'Lakshmi Pillai', 5, 'Exactly as described', 'Delivered in two days and well packed. Happy with the purchase.', 'Published'],
  ['*', 'Harsh Vardhan', 4, 'Good value', 'Does what it says. Packaging could use less plastic.', 'Published'],
  ['p027', 'Riya Sen', 5, 'Could not put it down', 'Lovely stories, and the paper quality is good.', 'Pending'],
];

export const REVIEWS: Review[] = RAW.map(([productId, author, rating, title, body, status], i) => ({
  id: `rv${i + 1}`,
  productId,
  author,
  rating,
  title,
  body,
  status,
  date: `${(i * 2) % 28 + 1} ${i < 8 ? 'Dec' : 'Nov'} 2026`,
  verified: i % 4 !== 3,
  helpful: (i * 7) % 23,
  reply: i === 7 ? 'Sorry about this. A replacement is on its way and will reach you by Friday.' : undefined,
}));
