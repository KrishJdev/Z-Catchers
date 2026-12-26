import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { rankByStrikes, StrikeLeaderboard } from '../src/components/StrikeLeaderboard.tsx';

const members = [
  { id: 'e', discord_username: 'Echo', strike_counts_unavailable: true, strikes_used: 0 },
  { id: 'b', avatar_url: 'https://cdn.discordapp.com/avatars/123/abc.png', discord_username: 'Bee', strikes_used: 0, metastrikes_used: 3 },
  { id: 'c', discord_username: 'Cee', strikes_count: 1 },
  { id: 'a', discord_username: 'Ace', strikes_used: 0 },
  { id: 'd', discord_username: 'Dee', strikes_used: 2, strikes_count: 7 },
  { id: 'f', discord_username: 'Fox' },
];
const scores = rows => rows.map(({ member, count, rank }) => [member.id, count, rank]);
const expected = [
  ['a', 0, 1], ['b', 0, 1], ['c', 1, 3], ['d', 7, 4],
  ['e', null, null], ['f', null, null],
];
assert.deepEqual(scores(rankByStrikes(members)), expected);
assert.deepEqual(scores(rankByStrikes(members, true)), [3, 2, 0, 1, 4, 5].map(i => expected[i]));
assert.deepEqual(scores(rankByStrikes(members.slice(2, 3))), [['c', 1, 1]]);
assert.deepEqual(rankByStrikes([]), []);
assert.equal(members[0].id, 'e');

const html = renderToStaticMarkup(createElement(StrikeLeaderboard, { members, viewerId: 'b' }));
assert.match(html, /Bee.*You/);
assert.match(html, />1 strike</);
assert.match(html, />0 strikes</);
assert.equal(html.match(/Unavailable/g)?.length, 2);
assert.match(html, /Fewest first/);
assert.match(html, /Most first/);

assert.ok(html.includes('src="' + members[1].avatar_url + '" alt=""'));
assert.match(html, />A<\/span><span class="truncate">Ace/);
