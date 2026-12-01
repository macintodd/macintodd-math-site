// One source for the A2 rigid-transformation cards, Details and in-widget information windows
export type A2RigidVariant='notation'|'single'|'double'
export const a2RigidSlugs:Record<A2RigidVariant,string>={notation:'beta/rigid-transformation-notation',single:'beta/single-rigid-graphs',double:'beta/two-rigid-graphs'}
export const a2RigidTitles:Record<A2RigidVariant,string>={notation:'6. Identify Rigid Transformations from f(x) Notation',single:'4. Identify Single Rigid Transformations Graphically',double:'5. Identify Two Rigid Transformations Graphically'}
export const a2RigidInfo:Record<A2RigidVariant,readonly {label:string;value:string}[]>={
 notation:[
  {label:'Skills',value:'Identify f(x)+k, f(x)−k, f(x−h), f(x+h), −f(x) and f(−x) as a shift up, down, right or left, or a reflection.'},
  {label:'Scoring',value:'All six transformations in one perfect run; a miss restarts the run. Score = share of the six found in the current run, out of 10.'},
  {label:'Special Features',value:'Transformation Rules flip side, Star Launch, unscored example, resume code and reflections.'},
 ],
 single:[
  {label:'Functions',value:'constant, linear, absolute value, quadratic, cubic'},
  {label:'Scoring',value:'10 correct answers and a best streak of 5 earn 10/10; each missing streak step costs a point.'},
  {label:'Special Features',value:'Parent and transformed graphs on one grid, tap points to read coordinates, Transformation Rules flip side, Star Launch, resume code and reflections.'},
 ],
 double:[
  {label:'Functions',value:'linear, absolute value, quadratic, cubic (a constant line cannot show two different moves)'},
  {label:'Scoring',value:'10 correct answers and a best streak of 5 earn 10/10; each missing streak step costs a point.'},
  {label:'Special Features',value:'Two moves in order, reflections first; parent and transformed graphs on one grid, tap points to read coordinates, Transformation Rules flip side, Star Launch, resume code and reflections.'},
 ],
}
