import assert from 'node:assert/strict'
import {questionTabs, askText, shortText, answerKey, tagIcon, colorSwatch, players, zooItems, allTags, tagWords, clueChoices, clueText, spyLine, answerQuestion, waitersFor, waitStatus, startIsFree, startIsForMe, nextSpy, nextRound, firstState, soloRound, cluesShown, onlinePlayers, cleanChat, itemLabel, WAIT_MS} from '../src/lib/family-game-room.ts'

// The family: 13 people, unique ids.
assert.equal(players.length, 13)
assert.equal(new Set(players.map(p => p.id)).size, 13)

// Zoo items: unique ids, on the map, every tag has words, at least 3 clue choices that are all true.
assert.equal(new Set(zooItems.map(i => i.id)).size, zooItems.length)
for (const item of zooItems) {
  assert.ok(item.x > 30 && item.x < 970 && item.y > 25 && item.y < 615, `${item.id} on map`)
  for (const t of item.tags) assert.ok(allTags.includes(t) && tagWords[t], `${item.id} tag ${t}`)
  for (let k = 0; k < 20; k++) {
    const c = clueChoices(item)
    assert.equal(c.length, 3); assert.equal(new Set(c).size, 3)
    for (const clue of c) if (clue !== 'letter') assert.ok(answerQuestion(clue, item))
  }
}
// Items are spaced so fingers can tap them (centers at least 50 map units apart).
for (const a of zooItems) for (const b of zooItems) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 50, `${a.id} too close to ${b.id}`)
const horse = zooItems.find(i => i.id === 'horse')
assert.equal(spyLine('brown', horse), 'I spy with my little eye something that is brown!')
assert.equal(clueText('letter', horse), 'starts with the letter H')
assert.equal(itemLabel(zooItems.find(i => i.id === 'ice-cream')), 'ice cream')

// Who's online: heartbeat within 30 seconds.
const now = 1_000_000
const presence = {wyatt: {at: now - 5_000, where: 'waiting', game: 'ispy', since: now - 20_000}, emy: {at: now - 40_000, where: 'waiting', game: 'ispy', since: now - 30_000}, allie: {at: now - 1_000, where: 'waiting', game: 'ispy', since: now - 10_000}, lewis: {at: now, where: 'lobby'}}
assert.deepEqual(onlinePlayers(presence, now).map(x => x.player.id), ['wyatt', 'lewis', 'allie'])
const waiters = waitersFor('ispy', presence, now)
assert.deepEqual(waiters.map(w => w.id), ['wyatt', 'allie']) // Emy's heartbeat is stale

// Waiting room: alone → solo after 60 s; group → host is earliest; late joiner gets 10 s.
let s = waitStatus('lewis', now, [], now + 59_000)
assert.equal(s.kind, 'alone'); assert.equal(s.soloReady, false)
s = waitStatus('lewis', now, [], now + WAIT_MS)
assert.equal(s.soloReady, true)
s = waitStatus('allie', now - 10_000, waiters, now)
assert.equal(s.kind, 'group'); assert.equal(s.host, 'wyatt'); assert.equal(s.startsAt, now - 20_000 + WAIT_MS)
s = waitStatus('allie', now + 70_000, [{id: 'wyatt', since: now}, {id: 'allie', since: now + 70_000}], now + 70_000)
assert.equal(s.startsAt, now + 80_000)

// Starting: only one start per 5 seconds; a start sends only listed players who were waiting.
assert.ok(startIsFree(null, now)); assert.ok(!startIsFree({room: 'r', players: [], at: now - 1000}, now)); assert.ok(startIsFree({room: 'r', players: [], at: now - 6000}, now))
assert.ok(startIsForMe({room: 'r', players: ['wyatt'], at: now}, 'wyatt', now - 5000))
assert.ok(!startIsForMe({room: 'r', players: ['wyatt'], at: now - 60_000}, 'wyatt', now)) // an old game
assert.ok(!startIsForMe({room: 'r', players: ['emy'], at: now}, 'wyatt', now))

// Turns rotate and skip people who left.
const roster = ['wyatt', 'emy', 'allie']
assert.equal(nextSpy(roster, 'wyatt', new Set(roster)), 'emy')
assert.equal(nextSpy(roster, 'wyatt', new Set(['wyatt', 'allie'])), 'allie')
assert.equal(nextSpy(roster, 'allie', new Set(roster)), 'wyatt')
const st = nextRound({...firstState(roster, now), phase: 'found', secret: 'horse', clues: ['brown'], finder: 'emy'}, roster, new Set(roster), now + 1)
assert.deepEqual([st.round, st.spy, st.phase, st.secret, st.clues.length, st.finder], [2, 'emy', 'picking', null, 0, null])

// Solo: never repeats the last item; extra clue after 2 and 4 misses.
let prev = null
for (let k = 0; k < 200; k++) {const r = soloRound(prev); assert.notEqual(r.secret, prev); assert.equal(r.clues.length, 3); prev = r.secret}
assert.deepEqual([0, 1, 2, 3, 4, 9].map(cluesShown), [1, 1, 2, 2, 3, 3])

// Chat is trimmed and capped.
assert.equal(cleanChat('  hi   there '), 'hi there')
assert.equal(cleanChat('x'.repeat(500)).length, 200)
// Question tabs: Color, Kind, Body, Size, ABC; every tag appears once; colors have swatches; answers match the item.
assert.deepEqual(questionTabs.map(t => t.label), ['Color', 'Kind', 'Body', 'Size', 'ABC'])
const tabTags = questionTabs.slice(0, 4).flatMap(t => t.keys)
assert.deepEqual([...tabTags].sort(), [...allTags].sort())
for (const k of questionTabs[0].keys) assert.ok(colorSwatch[k], `swatch ${k}`)
for (const t of questionTabs) for (const k of t.keys) {assert.ok(askText(k).endsWith('?')); assert.ok(shortText(k).length > 0 && shortText(k).length <= 16, `short ${k}`)}
assert.equal(answerKey('letter:H', horse), true); assert.equal(answerKey('letter:Z', horse), false); assert.equal(answerKey('brown', horse), true)
assert.ok(!Object.values(tagIcon).includes('🐍'), 'no icon gives away an answer')
console.log('family game room ok')
