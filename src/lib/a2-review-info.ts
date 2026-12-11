// One source for the cards, Details and in-widget information windows of the newest A2 Transformation Sequence widgets.
export type A2ReviewWidget='stretch'|'review'|'sprint'|'quiz'|'speed'
export const a2ReviewSlugs:Record<A2ReviewWidget,string>={stretch:'beta/a2-stretch-reflect',review:'beta/a2-transformations-review',sprint:'beta/a2-transformation-sprint',quiz:'beta/a2-transformations-quiz',speed:'beta/a2-speed-review'}
export const a2ReviewTitles:Record<A2ReviewWidget,string>={stretch:'Practice: Stretches, Shrinks and Reflections',review:'A2 Transformations Review',sprint:'A2 Transformation Sprint (60 seconds)',quiz:'A2 Transformations Quiz',speed:'Speed Review'}
export const a2ReviewInfo:Record<A2ReviewWidget,readonly {label:string;value:string}[]>={
 stretch:[
  {label:'Skills',value:'Identify a vertical stretch (2 or 3), a vertical shrink (1/2, 1/4 or 3/4) and a reflection over the x-axis, from graphs and from equations.'},
  {label:'Scoring',value:'10 correct answers and a best streak of 5 earn 10/10 before hints; hints cost 0.25 each, capped at 0.50 per problem.'},
  {label:'Special Features',value:'Unscored example, tappable matching points, guided elimination hints, Transformation Rules, Star Launch, seven-day stop/resume on this device and reflections.'},
 ],
 review:[
  {label:'Skills',value:'Every A2 Transformation Sequence skill: families from graphs and equations, parent graphs and values, transformations from graphs, f(x) notation and equations, stretches, shrinks and reflections.'},
  {label:'Scoring',value:'Best streak in any section, out of 10. Number correct and each section’s results appear on the report.'},
  {label:'Special Features',value:'Choose one skill to practice, Mixed review, or quiz-level practice (the quiz mix, two-move graphs, two- and three-move equations, combined f(x) notation); switch sections any time; Transformation Rules flip side; Star Launch; saved on this device.'},
 ],
 sprint:[
  {label:'Skills',value:'Read g(x) and choose the description of its transformations: 10 single moves, then 6 two-move equations, then a mix of 1, 2 and 3 moves.'},
  {label:'Scoring',value:'1 point per correct answer in 60 seconds; best streak shown. Misses cost time, not points.'},
  {label:'Special Features',value:'Teacher go word starts the class together; anonymous badge on the Transformations leaderboard; practice round any time.'},
 ],
 speed:[
  {label:'Skills',value:'Unit 1B test review without systems: function families, parent graphs and values, transformations from graphs and equations (b = 1), stretches and shrinks, and writing g(x) from a described transformation of f.'},
  {label:'Scoring',value:'1 point per correct answer in 60 seconds; best streak shown. Every question is multiple choice. Misses cost time, not points.'},
  {label:'Special Features',value:'Teacher go word (widget 6) starts the class together; anonymous badge on the Transformations leaderboard; Pause stops the clock for a discussion, and a paused round is removed from the leaderboard when it ends; practice round any time.'},
 ],
 quiz:[
  {label:'Skills',value:'20 questions across the whole A2 Transformation Sequence, in teaching order.'},
  {label:'Scoring',value:'Number correct out of 20. No feedback until the quiz is submitted.'},
  {label:'Special Features',value:'Full screen; every time the student leaves the quiz tab, switches apps, exits full screen or reopens the quiz is recorded on the quiz record; saved on this device; an optional Macintodd ID sends the score, answers, quiz record and reflections to MathBoard (no names) and lets the student continue on another device.'},
 ],
}
