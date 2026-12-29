// Student access codes: parsing the sheet's "Codes for app (no names)" tab, and the Firebase rules shape.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {normalizeCode,normalizeTeacherCode,parseCodeList,codeSummary,codeName,scoresCsv} from '../src/lib/act-codes.ts'
assert.equal(normalizeCode(' k7qm4p '),'K7QM4P');assert.equal(normalizeCode('K7Q-M4P'),'K7QM4P')
for(const bad of ['K7QM4','K7QM4PP','K0QM4P','KIQM4P','K1QM4P','KLQM4P','KOQM4P',''])assert.equal(normalizeCode(bad),null,bad)
assert.equal(normalizeTeacherCode('4tpp-w7j7'),'4TPPW7J7')
// pasted from Google Sheets (tabs), with header, blank lines and a duplicate
const {rows,bad}=parseCodeList('Access code\tSection\tTeacher\nCKKE9K\t2\tTodd\n\n7v3hgp\t5\tThornton\nnot a code\t1\tTodd\nR4G5QY\tTest 1\tBlacketer\nCKKE9K\t8\tTodd\nAPQD8F\t3\tSomeone','todd')
assert.deepEqual(rows,[{code:'CKKE9K',section:'8',teacher:'todd'},{code:'7V3HGP',section:'5',teacher:'thornton'},{code:'R4G5QY',section:'Test 1',teacher:'blacketer'},{code:'APQD8F',section:'3',teacher:'todd'}])
assert.deepEqual(bad,['not a code\t1\tTodd'])
// commas (CSV) work too
assert.deepEqual(parseCodeList('"C3HSSN","4","Todd"','thornton').rows,[{code:'C3HSSN',section:'4',teacher:'todd'}])
assert.deepEqual(codeSummary({A:{section:'2',teacher:'todd',addedAt:1},B:{section:'2',teacher:'todd',addedAt:1},C:{section:'10',teacher:'todd',addedAt:1},D:{section:'5',teacher:'thornton',addedAt:1}}),[{teacher:'thornton',section:'5',count:1},{teacher:'todd',section:'2',count:2},{teacher:'todd',section:'10',count:1}])
// rules: teacher codes are never readable, student code list only for signed-in teachers
const r=JSON.parse(readFileSync(new URL('../docs/apcalc-survey.rules.json',import.meta.url))).rules
assert.equal(r.teacherKeys['.read'],false);assert.equal(r.teacherKeys['.write'],false)
assert.match(r.teacherAuth.$uid['.validate'],/teacherKeys/);assert.match(r.studentCodes['.read'],/teacherAuth/);assert.match(r.studentCodes.$code['.write'],/teacherAuth/)
// the public repo holds no teacher code
assert.ok(!/teacherKeys"\s*:\s*\{[^}]*[A-Z0-9]{8}/.test(JSON.stringify(r)))
// random code names: same code → same name, two words, no real-name data
assert.equal(codeName('CKKE9K'),codeName('ckke9k'));assert.match(codeName('K7QM4P'),/^[A-Z][a-z]+ [A-Z][a-z]+$/)
const names=new Set();for(const c of ['CKKE9K','7V3HGP','R4G5QY','C3HSSN','JW3AGX','ASFTMS','284XC5','N9C2RY','YSXP7W','B5SJ5A'])names.add(codeName(c));assert.ok(names.size>=9,'names spread out')
// per-code report scores: teacher-only reads, writes only for codes on the list
assert.match(r.progress.$code['.read'],/teacherAuth/);assert.match(r.progress.$code.$widget.$session['.write'],/studentCodes/)
assert.equal(r.preactBoard.$widget.$id.code,undefined,'the public board never stores a code')
// scores file: every code, best/total per widget, clear headers, no names
const csv=scoresCsv({CKKE9K:{section:'2',teacher:'todd',addedAt:1},R4G5QY:{section:'5',teacher:'todd',addedAt:1}},{CKKE9K:{p5:{a:{gold:2,of:5,correct:7,seconds:45,points:12,made:5,day:'2027-01-07',updatedAt:1},b:{gold:4,of:5,correct:9,seconds:120,points:8,made:3,day:'2027-01-12',updatedAt:2}}}}).trim().split('\n')
assert.equal(csv[0],'Access code,Section,"PreACT 1–5: gold stars (best session, of 5)",PreACT 1–5: correct answers (all sessions),PreACT 1–5: shot seconds earned (best session),PreACT 1–5: Hoop Shot points (best session),PreACT 1–5: sessions,PreACT 1–5: last worked')
assert.equal(csv[1],'CKKE9K,2,4,16,120,12,2,2027-01-12');assert.equal(csv[2],'R4G5QY,5,,,,,,')
console.log('PASS access codes: scores file, code names, parsing (tabs, commas, header, duplicates, look-alikes), summary, rules shape')
