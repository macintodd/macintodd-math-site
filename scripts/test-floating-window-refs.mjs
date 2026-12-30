// A state updater such as setBox(b => ... drag.current!.dx ...) can run after the pointer release has set the ref to null,
// which crashes the whole page (teacher scratch pad, December 29, 2026). Read the ref into a constant before calling setState.
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
const files=readdirSync('src',{recursive:true}).filter(f=>/\.tsx?$/.test(f)).map(f=>join('src',f))
const unsafe=/\bset[A-Z]\w*\(\(?\w+\)?\s*=>[^;\n]*\.current!\./
const bad=files.flatMap(f=>readFileSync(f,'utf8').split('\n').flatMap((line,i)=>unsafe.test(line)?[`${f}:${i+1}`]:[]))
// The check must still recognize the line that crashed.
if(!unsafe.test('setBox(b=>clamp({...b,x:e.clientX-drag.current!.dx}))'))throw new Error('the check no longer finds the original bug')
if(bad.length)throw new Error('A state updater reads a ref that may already be cleared:\n'+bad.join('\n'))
console.log(`PASS ${files.length} files: no state updater reads a ref that a pointer release can clear`)
