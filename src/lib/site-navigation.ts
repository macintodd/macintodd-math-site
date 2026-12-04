/** Page chrome only. Activity state, scoring and MathBoard are owned by each widget. */
const hubs=new Set(['/apps','/apps/beta','/apps/writing-linear-equations','/apps/graphing-linear-equations','/apps/unit-1b-test-practice','/apps/precalculus-1-6-1-7b-review','/apps/beta/a2-transformations-lesson','/apps/slope/results'])
export function isActivityPage(path:string){return path.startsWith('/apps/')&&!hubs.has(path.replace(/\/$/,''))}
export const siteChromeBootstrap=`if(window.MathBoardApplet||window.self!==window.top||new URLSearchParams(window.location.search).get('mathboardDisplay')==='1'){document.documentElement.setAttribute('data-embedded-widget','true')}`
