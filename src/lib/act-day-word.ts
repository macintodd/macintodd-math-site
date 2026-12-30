/** Skill Practice word for the ACT Training Days. The teacher page makes one word per section (1–9) and day.
 *  Someone with no section (no access code, teacher sign-in, code not checked because the internet was out)
 *  may use any section's word from today. */
import {checkGoWord} from './a2-go-word.ts'
export const actSections=['1','2','3','4','5','6','7','8','9']
export const checkDayWord=(input:string,section:string,widget:number,d=new Date())=>(section.trim()?[section]:actSections).some(s=>checkGoWord(input,s,widget,d))
