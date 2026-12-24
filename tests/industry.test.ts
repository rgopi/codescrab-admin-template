import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ads, createAd, NO_AD_FILTERS, publishAd, searchAds, statusOf } from '../src/pages/classifieds/data.ts';
import { chat, removeFolder, searchChats, startChat, titleFrom } from '../src/pages/assistant/data.ts';
import { arrival, busPlan, findTrips, passengerErrors, takenOn } from '../src/pages/bus/data.ts';
import { FILMS, hallFor, halls, takenFor, TIMES } from '../src/pages/cinema/data.ts';
import { addComment, posts, publish, react, selectPosts, timeAgo, vote } from '../src/pages/feed/data.ts';
import { change, checkAlerts, COMPANIES, history, portfolioSeries, quotes, RANGES, series, tick } from '../src/pages/market/data.ts';
import { filterProjects, PROJECTS } from '../src/pages/portfolio/data.ts';
import { BUILDINGS, filterBuildings, NO_FILTERS, planImage } from '../src/pages/realestate/data.ts';
import { trace, validateWorkflow, workflows } from '../src/pages/workflows/data.ts';
import { validatePlan } from '../src/plugins/seats/seats.ts';

test('market: every range has bars, new companies have gaps', () => {
  const old = COMPANIES[0]!;
  for (const r of RANGES) {
    const bars = series(old, r)!;
    assert.ok(bars.length > 1 && bars.length <= 64, `${r}: ${bars.length}`);
    assert.ok(bars.every((b) => b.low <= Math.min(b.open, b.close) && b.high >= Math.max(b.open, b.close)), r);
  }
  assert.equal(series(old, '1D')!.at(-1)!.close, history(old).at(-1)!.close);
  const young = COMPANIES.find((c) => c.days < 66)!;
  assert.equal(series(young, '1Y'), undefined);
  assert.ok(series(young, 'All'));
  assert.ok(history(old).every((d) => d.date.getDay() % 6 !== 0));
  assert.ok(portfolioSeries('1Y').every((x) => x.value > 0));
});

test('market: ticks keep the previous close, alerts fire once', () => {
  const now = quotes.get();
  const next = tick(now, () => 1);
  assert.equal(next.NILA!.previous, now.NILA!.previous);
  assert.ok(change(next.NILA!) > change(now.NILA!));
  const list = [{ id: '1', symbol: 'NILA', when: 'above' as const, price: 1, on: true }, { id: '2', symbol: 'NILA', when: 'below' as const, price: 1, on: true }];
  const hit = checkAlerts(list, now);
  assert.deepEqual(hit.map((a) => a.on), [false, true]);
  assert.equal(checkAlerts(hit, now), hit);
});

test('feed: one reaction each, one vote, order and filters', () => {
  const id = posts.get()[0]!.id;
  const before = posts.get()[0]!.reactions.like;
  react(id, 'like');
  react(id, 'love');
  const p = posts.get()[0]!;
  assert.deepEqual([p.reactions.like, p.mine], [before, 'love']);
  const poll = posts.get().find((x) => x.poll)!;
  vote(poll.id, 0);
  vote(poll.id, 1);
  assert.equal(posts.get().find((x) => x.id === poll.id)!.poll!.options[0]!.votes, poll.poll!.options[0]!.votes + 1);
  assert.equal(posts.get().find((x) => x.id === poll.id)!.poll!.options[1]!.votes, poll.poll!.options[1]!.votes);
  addComment(id, 'Hello', p.comments[0]!.id);
  assert.equal(posts.get()[0]!.comments[0]!.replies!.at(-1)!.text, 'Hello');
  publish({ kind: 'text', text: 'New' });
  assert.equal(selectPosts(posts.get(), 'All', 'latest', [])[0]!.text, 'New');
  assert.ok(selectPosts(posts.get(), 'Announcements', 'top', []).every((x) => x.kind === 'announcement'));
  assert.equal(timeAgo(new Date(Date.now() - 90 * 60_000).toISOString()), '1 h ago');
});

test('AI chat: folders can go without losing chats, search reads messages', () => {
  const id = startChat('  Where   is my order?  ', { folderId: 'f1' });
  assert.equal(chat.get().conversations[0]!.title, 'Where is my order?');
  removeFolder('folders', 'f1');
  assert.equal(chat.get().conversations.find((c) => c.id === id)!.folderId, undefined);
  assert.ok(searchChats(chat.get(), 'debouncedvalue').length === 1);
  assert.ok(titleFrom('x'.repeat(90)).length <= 42);
});

test('classifieds: new ads wait, old ads expire, public search shows active ads', () => {
  const id = createAd({ title: 'Garden chair', category: 'Furniture', price: 100, condition: 'Used', place: 'Chennai', description: 'A chair', image: 'x' });
  const find = () => ads.get().find((a) => a.id === id)!;
  assert.equal(statusOf(find()), 'Pending');
  assert.equal(searchAds(ads.get(), { ...NO_AD_FILTERS, query: 'garden chair' }).length, 0);
  publishAd(id);
  assert.equal(searchAds(ads.get(), { ...NO_AD_FILTERS, query: 'garden chair' }).length, 1);
  assert.equal(statusOf({ ...find(), expires: '2020-01-01' }), 'Expired');
  const cheap = searchAds(ads.get(), { ...NO_AD_FILTERS, sort: 'cheap', min: 500 }).map((a) => a.price);
  assert.deepEqual(cheap, [...cheap].sort((a, b) => a - b));
  assert.ok(cheap.every((p) => p >= 500));
});

test('cinema: sample halls are valid and every show has a hall', () => {
  for (const h of halls.get()) assert.deepEqual(validatePlan(h), [], h.name);
  for (const f of FILMS) for (const t of TIMES) assert.ok(hallFor(halls.get(), f.id, t));
  const hall = halls.get()[0]!;
  const booking = { id: '1', show: 's', reference: 'r', film: 'f', hall: 'h', when: 'w', seats: ['C3'], name: 'n', email: 'e', total: 1 };
  assert.ok(takenFor(hall, 's', [booking]).includes('C3'));
});

test('bus: trips, arrival on the next day and passenger checks', () => {
  assert.deepEqual(findTrips('Chennai', 'Chennai'), []);
  const trips = findTrips('Chennai', 'Coimbatore');
  assert.equal(trips.length, 5);
  for (const t of trips) assert.deepEqual(validatePlan(t.plan), []);
  assert.deepEqual(arrival({ departs: '22:45', minutes: 540 }), { time: '07:45', nextDay: true });
  assert.ok(!takenOn(trips[0]!, '2027-01-01', []).includes(busPlan('x', false, 100).rows[10]!.cells[4]!.id));
  assert.deepEqual(passengerErrors({ name: 'A', age: '30' }), { name: undefined, age: undefined });
  assert.ok(passengerErrors({ name: ' ', age: '400' }).age);
});

test('building projects and portfolio: filters', () => {
  assert.equal(filterBuildings(BUILDINGS, NO_FILTERS).length, BUILDINGS.length);
  assert.ok(filterBuildings(BUILDINGS, { ...NO_FILTERS, city: 'Bengaluru', max: 5e6 }).every((b) => b.slug === 'green-acres'));
  for (const b of BUILDINGS) for (const p of b.plans) assert.match(planImage(p), /^data:image\/svg/);
  assert.equal(filterProjects('Branding', 'ferries').length, 1);
  assert.equal(new Set(PROJECTS.map((p) => p.slug)).size, PROJECTS.length);
});

test('workflows: samples are valid and stop at an approval', () => {
  // Drafts may be unfinished.
  for (const w of workflows.get().filter((x) => x.status !== 'Draft')) assert.deepEqual(validateWorkflow(w), [], w.name);
  const leave = workflows.get().find((w) => w.id === 'leave')!;
  const long = trace(leave, { days: 6, type: 'Casual' }, {});
  assert.equal(long.waiting?.type, 'approval');
  assert.equal(trace(leave, { days: 6, type: 'Casual' }, { [long.waiting!.id]: true }).ended, true);
  assert.equal(trace(leave, { days: 1, type: 'Casual' }, {}).waiting, undefined);
});
