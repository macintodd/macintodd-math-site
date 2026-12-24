import assert from 'node:assert/strict'
import {questionTabs, askText, shortText, answerKey, tagIcon, colorSwatch, players, zooItems, allTags, tagWords, clueChoices, clueText, spyLine, answerQuestion, waitersFor, waitingIds, newGuestId, guestFromId, playerById, guestWeather, startIsFree, startIsForMe, nextSpy, nextRound, firstState, soloRound, cluesShown, onlinePlayers, cleanChat, itemLabel} from '../src/lib/family-game-room.ts'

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

// Waiting room (no countdown): Start lists everyone waiting, always including me.
assert.deepEqual(waitingIds('allie', now - 10_000, waiters), ['wyatt', 'allie'])
assert.deepEqual(waitingIds('lewis', now, waiters), ['wyatt', 'allie', 'lewis'])
assert.deepEqual(waitingIds('lewis', now, []), ['lewis'])

// Guests: a color + weather name, readable by everyone from the id alone.
const gid = newGuestId()
const g = guestFromId(gid)
assert.ok(g && g.guest && /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(g.name), gid)
assert.equal(playerById(gid)?.name, g.name)
assert.equal(guestFromId('wyatt'), null)
assert.ok(guestWeather.length >= 12)
const gp = {[gid]: {at: now, where: 'lobby'}}
assert.deepEqual(onlinePlayers(gp, now).map(x => x.player.id), [gid])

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
// ---- Memory Match
const M = await import('../src/lib/family-match.ts')
for (const set of M.cardSets) for (const [a, b] of set.pairs) {assert.ok(a.label && b.label, set.id)}
assert.equal(M.cardSets[0].id, 'animals')
for (const z of M.boardSizes) assert.equal(z.cols * z.rows, z.pairs * 2, z.id)
assert.deepEqual([1, 2, 3, 4, 6].map(M.defaultSize), ['4x4', '4x4', '4x5', '6x6', '6x6'])
for (const set of M.cardSets) for (const z of M.boardSizes) if (M.sizeFits(set, z)) {
  const deck = M.deal(set.id, z.id); assert.equal(deck.length, z.pairs * 2)
  const counts = {}; for (const c of deck) counts[M.pairOf(c)] = (counts[M.pairOf(c)] ?? 0) + 1
  assert.ok(Object.values(counts).every(n => n === 2), `pairs ${set.id} ${z.id}`)
}
assert.ok(!M.sizeFits(M.setById('numbers'), M.sizeById('6x6')))
let ms = M.startMatch({...M.firstMatchState(['wyatt', 'emy'], 0), size: '3x4'})
const pos = {}; ms.deck.forEach((c, i) => (pos[M.pairOf(c)] ??= []).push(i))
const [[a1, a2], [b1]] = Object.values(pos)
assert.equal(M.flip(ms, a1, 'emy'), null) // not Emy's turn
let fr = M.flip(ms, a1, 'wyatt'); assert.equal(fr.outcome, 'first')
assert.equal(M.flip(fr.state, a1, 'wyatt'), null) // same card twice
fr = M.flip(fr.state, a2, 'wyatt'); assert.equal(fr.outcome, 'match'); assert.equal(fr.state.turn, 'wyatt'); assert.equal(M.pairsFound(fr.state, 'wyatt'), 1)
const other = ms.deck.findIndex((c, i) => i !== b1 && M.pairOf(c) !== M.pairOf(ms.deck[b1]) && !fr.state.matched[i])
let miss = M.flip(M.flip(fr.state, b1, 'wyatt').state, other, 'wyatt'); assert.equal(miss.outcome, 'miss')
assert.equal(M.flip(miss.state, 0, 'wyatt'), null) // two already up
const passed = M.passTurn(miss.state, ['wyatt', 'emy'], new Set(['wyatt', 'emy'])); assert.equal(passed.turn, 'emy'); assert.deepEqual(passed.up, [])
assert.equal(M.passTurn(miss.state, ['wyatt', 'emy'], new Set(['wyatt'])).turn, 'wyatt')

// ---- Draw & Guess
const D = await import('../src/lib/family-draw.ts')
assert.equal(new Set(D.drawWords.map(w => w.word)).size, D.drawWords.length)
assert.deepEqual([1, 2, 3, 4, 6, 13].map(D.choiceCount), [4, 4, 6, 8, 12, 12])
for (let n = 2; n <= 6; n++) {const c = D.makeChoices('cat', n); assert.equal(c.length, D.choiceCount(n)); assert.ok(c.includes('cat')); assert.equal(new Set(c).size, c.length)}
const ds = D.newDrawRound(['wyatt', 'emy', 'allie'], 'wyatt', 1, [], 1000)
assert.equal(ds.choices.length, 6); assert.ok(ds.choices.includes(ds.word))
const on = new Set(['wyatt', 'emy', 'allie'])
assert.equal(D.roundOver(ds, {}, ['wyatt', 'emy', 'allie'], on, 2000), false)
assert.equal(D.roundOver(ds, {emy: {choice: 'x', at: 1}}, ['wyatt', 'emy', 'allie'], on, 2000), false)
assert.equal(D.roundOver(ds, {emy: {choice: 'x', at: 1}, allie: {choice: ds.word, at: 1}}, ['wyatt', 'emy', 'allie'], on, 2000), true)
assert.equal(D.roundOver(ds, {}, ['wyatt', 'emy', 'allie'], on, 1000 + D.DRAW_MS), true)
// Timer choices: 2 minutes, or no timer (round only ends when everyone guessed or the drawer shows the answer).
const two = D.newDrawRound(['wyatt', 'emy'], 'wyatt', 1, [], 1000, 120_000)
assert.equal(D.roundOver(two, {}, ['wyatt', 'emy'], on, 1000 + 90_000), false)
assert.equal(D.roundOver(two, {}, ['wyatt', 'emy'], on, 1000 + 120_000), true)
const free = D.newDrawRound(['wyatt', 'emy'], 'wyatt', 1, [], 1000, 0)
assert.equal(D.roundOver(free, {}, ['wyatt', 'emy'], on, 1000 + 3_600_000), false)
const intro = D.firstDrawState(['wyatt', 'emy', 'allie'], 1000)
assert.equal(intro.phase, 'intro'); assert.equal(D.nextDrawer(['wyatt', 'emy', 'allie'], intro.drawer, on), 'wyatt')
assert.equal(D.roundOver(intro, {}, ['wyatt'], on, 1e12), false)
const pts = D.drawPoints(ds, {emy: {choice: 'x', at: 1}, allie: {choice: ds.word, at: 1}})
assert.deepEqual(pts.right, ['allie']); assert.deepEqual(pts.points, {allie: 1, wyatt: 1})
assert.deepEqual(D.drawPoints(ds, {emy: {choice: 'x', at: 1}}).points, {})
assert.equal(D.nextDrawer(['wyatt', 'emy', 'allie'], 'wyatt', new Set(['wyatt', 'allie'])), 'allie')
console.log('family game room ok')

// Cleanup: old chat (7 days), finished rooms (12 hours after the last move) and left-behind presence (1 day), with 10 minutes to spare.
{
  const {staleData, CHAT_KEEP_MS, ROOM_KEEP_MS, PRESENCE_KEEP_MS, CLEANUP_SLACK_MS} = await import('../src/lib/family-game-room.ts')
  const t = 10_000_000_000, extra = CLEANUP_SLACK_MS + 1
  const stale = staleData({
    chat: {old: {at: t - CHAT_KEEP_MS - extra}, edge: {at: t - CHAT_KEEP_MS - 1}, fresh: {at: t - 1000}, broken: null},
    rooms: {'ispy-a-b': {state: {at: t - ROOM_KEEP_MS - extra}}, 'draw-a-b': {state: {at: t - 60_000}}, 'match-a-b': {}},
    presence: {gone: {at: t - PRESENCE_KEEP_MS - extra}, here: {at: t}},
  }, t)
  assert.deepEqual(stale, {'chat/old': null, 'rooms/ispy-a-b': null, 'presence/gone': null})
  assert.deepEqual(staleData({}, t), {})
}
