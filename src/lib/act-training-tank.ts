import {bilingual} from './act-training-spanish.ts'

export const fillRates = [10, 20, 50] as const
export const startAmounts = [100, 30, 0] as const
export const tankExamples = [
 {start:30, rate:5, end:100},
 {start:0, rate:10, end:100},
 {start:100, rate:-10, end:0},
] as const
export const practicePass = 7
export const practiceLength = 10
export const courtRoundMs = 60_000
export const volumeAt = (start:number, rate:number, time:number) => Math.max(0, Math.min(100, start + rate * time))

const contexts = [
 ['The drink tank starts with {a} gallons and gains {b} gallons each minute.','drink in the tank','gallons','gallons per minute','starts with {a} gallons','gains {b} gallons each minute'],
 ['The tank begins with {a} gallons and drains {b} gallons every minute.','water remaining','gallons','gallons per minute','begins with {a} gallons','drains {b} gallons every minute'],
 ['A bike rental has a ${a} flat fee and costs ${b} per hour after that.','total rental cost','dollars','dollars per hour','${a} flat fee','${b} per hour'],
 ['A hiker starts {a} feet above the trailhead and climbs {b} feet each minute.','height above the trailhead','feet','feet per minute','starts {a} feet above the trailhead','climbs {b} feet each minute'],
 ['A snack stand starts the day with {a} cups and sells {b} cups per hour.','cups remaining','cups','cups per hour','starts the day with {a} cups','sells {b} cups per hour'],
 ['A delivery costs ${a} to start and ${b} for each mile.','total delivery cost','dollars','dollars per mile','${a} to start','${b} for each mile'],
] as const

const contextsEs = [
 ['El tanque de bebida empieza con {a} galones y recibe {b} galones cada minuto.','bebida en el tanque','galones','galones por minuto','empieza con {a} galones','recibe {b} galones cada minuto'],
 ['El tanque empieza con {a} galones y pierde {b} galones cada minuto.','agua restante','galones','galones por minuto','empieza con {a} galones','pierde {b} galones cada minuto'],
 ['Alquilar una bicicleta cuesta una tarifa fija de ${a} más ${b} por hora.','costo total del alquiler','dólares','dólares por hora','tarifa fija de ${a}','${b} por hora'],
 ['Un excursionista empieza a {a} pies sobre el sendero y sube {b} pies cada minuto.','altura sobre el sendero','pies','pies por minuto','empieza a {a} pies sobre el sendero','sube {b} pies cada minuto'],
 ['Un puesto comienza el día con {a} vasos y vende {b} vasos por hora.','vasos restantes','vasos','vasos por hora','comienza el día con {a} vasos','vende {b} vasos por hora'],
 ['Una entrega cuesta ${a} de base y ${b} por cada milla.','costo total de la entrega','dólares','dólares por milla','${a} de base','${b} por cada milla'],
] as const

export function quickQuestion(seed:number, index:number, round:number){
 const context=(seed+index+round*5)%contexts.length
 const [story,quantity,units,rateUnits,startClue,rateClue]=contexts[context]
 const [storyEs,quantityEs,unitsEs,rateUnitsEs,startClueEs,rateClueEs]=contextsEs[context]
 const a=15+5*((seed+index*7+round*3)%16),b=2+((Math.floor(seed/7)+index*3+round*2)%9)
 const fill=(s:string)=>s.replace('{a}',String(a)).replace('{b}',String(b))
 const kind=index%4, rate=(context===1||context===4?'−':'')+b
 const amounts=(v:string)=>bilingual(v+' '+units,v+' '+unitsEs)
 const rates=(v:string)=>bilingual(v+' '+rateUnits,v+' '+rateUnitsEs)
 const time=bilingual('minutes or hours','minutos u horas')
 const entries=[
  ['What amount are we tracking?',bilingual(quantity,quantityEs),[time,bilingual('change per unit','cambio por unidad'),bilingual('starting amount','cantidad inicial')]],
  ['What is the starting amount?',amounts(String(a)),[amounts(String(b)),amounts('0'),amounts(String(a+b))]],
  ['What is the rate of change?',rates(rate),[rates(String(a)),rates((rate.startsWith('−')?'+':'−')+b),rates('0')]],
  ['What units measure the amount we are tracking?',bilingual(units,unitsEs),[bilingual(rateUnits,rateUnitsEs),time,bilingual('no units','sin unidades')]],
 ] as const
 const [prompt,answer,others]=entries[kind],answerIndex=(seed+index*3+round)%4
 const choices:string[]=[...others];choices.splice(answerIndex,0,answer)
 const displayStory=bilingual(fill(story),fill(storyEs))
 const highlight=kind===1?fill(startClue):kind===2?fill(rateClue):fill(story).split(' and ')[0].replace(/\.$/,'')
 const translatedClue=kind===1?fill(startClueEs):kind===2?fill(rateClueEs):fill(storyEs).split(' y ')[0].replace(/\.$/,'')
 const [before,after]=displayStory.split(highlight),translated=fill(storyEs).split(translatedClue)
 bilingual(highlight,translatedClue)
 if(before?.trim()&&translated.length===2)bilingual(before,translated[0])
 if(after?.trim()&&translated.length===2)bilingual(after,translated[1])
 return {story:displayStory,prompt,choices,answerIndex,highlight}
}
