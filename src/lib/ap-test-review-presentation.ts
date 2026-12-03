/** Presentation only: retain every authored expression and translate its prose labels. */
export function reviewMathTex(tex:string,translate:(text:string)=>string=(text)=>text){
 const translated=tex.replace(/\\text\{([^}]+)\}/g,(_,text:string)=>`\\text{${translate(text)}}`)
 // Choices are inline containers; explicitly stack approach conditions below lim there too.
 return /\\lim(?![A-Za-z])/.test(translated)?`\\displaystyle ${translated.replace(/\\lim(?![A-Za-z])(?:\\(?:no)?limits)?/g,'\\lim\\limits')}`:translated
}
