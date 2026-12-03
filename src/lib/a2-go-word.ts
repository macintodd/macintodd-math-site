// Teacher go word for the A2 Transformations Lesson speed round. The word comes from today's date, the class hour and the
// widget number, so the teacher's Go Word page and every student widget compute the same word with no server and no login.
// 3rd hour's word does not open 5th hour, and today's word does not work tomorrow.
export const goWords=['ROCKET','PICKLE','TIGER','COMET','WAFFLE','RIVER','MANGO','THUNDER','PANDA','CACTUS','MARBLE','ZEBRA','LEMON','GALAXY','PEPPER','OTTER','MAPLE','JIGSAW','DRAGON','PRETZEL','CANYON','WALRUS','BREEZE','NUGGET','FALCON','TACO','IGLOO','KOALA','MEADOW','PLANET','QUARTZ','ROBIN','SUNSET','TURTLE','VOLCANO','WIZARD','YOGURT','BANJO','COCONUT','DOLPHIN','EMERALD','FIDDLE','GIRAFFE','HAMMOCK','JELLY','LANTERN','MOOSE','NOODLE','ORBIT','PENGUIN','RAINBOW','SPROUT','TORNADO','VELVET','WHISTLE','BISCUIT','COBALT','DOODLE','FROSTY','GADGET'] as const
/** Local calendar date, e.g. 2026-12-03 */
export function localDateKey(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function hash(text:string){let h=2166136261;for(const ch of text){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h}
export function goWord(dateKey:string,hour:string,widget:number){return goWords[hash(`${dateKey}|${hour.trim()}|${widget}`)%goWords.length]}
const clean=(text:string)=>text.toUpperCase().replace(/[^A-Z]/g,'')
export function checkGoWord(input:string,hour:string,widget:number,d=new Date()){return clean(input)===goWord(localDateKey(d),hour,widget)}
