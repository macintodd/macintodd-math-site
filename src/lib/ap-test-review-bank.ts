/* Original practice items. No source assessments or excerpts are published. */
export const reviewBank = [
 {
  "id": "end-ratio",
  "topic": "End behavior",
  "stem": "Which horizontal line describes the end behavior?",
  "given": "R(x)=\\frac{-8x^4+3x-9}{12x^4+7}",
  "options": [
   "y=-\\frac23",
   "y=\\frac23",
   "y=0",
   "y=-8"
  ],
  "reason": "Equal degrees give the ratio of the leading coefficients, including the sign.",
  "work": [
   "\\lim_{x\\to\\pm\\infty}R(x)=\\frac{-8}{12}=-\\frac23"
  ]
 },
 {
  "id": "end-zero",
  "topic": "End behavior",
  "stem": "Which limit follows from the relative degrees?",
  "given": "Q(x)=\\frac{7x^2-4}{2x^5+x+6}",
  "options": [
   "\\lim_{x\\to\\infty}Q(x)=0",
   "\\lim_{x\\to\\infty}Q(x)=\\frac72",
   "\\lim_{x\\to\\infty}Q(x)=\\infty",
   "\\lim_{x\\to\\infty}Q(x)=-\\infty"
  ],
  "reason": "The denominator grows faster, so the quotient approaches zero.",
  "work": [
   "Q(x)\\sim\\frac{7}{2x^3}\\to0"
  ]
 },
 {
  "id": "end-sign",
  "topic": "End behavior",
  "stem": "Which pair gives the left-end and right-end limits, respectively?",
  "given": "S(x)=\\frac{-6x^5+2}{3x^2+8}",
  "options": [
   "(+\\infty,-\\infty)",
   "(-\\infty,+\\infty)",
   "(+\\infty,+\\infty)",
   "(-\\infty,-\\infty)"
  ],
  "reason": "The leading-term quotient is a negative cubic. Its left end rises and its right end falls.",
  "work": [
   "S(x)\\sim-2x^3"
  ]
 },
 {
  "id": "graph-one-sided",
  "topic": "Reading behavior",
  "stem": "Which limit describes the branch as x approaches −3 from the right?",
  "given": "\\lim_{x\\to-3^+}f(x)",
  "options": [
   "-\\infty",
   "+\\infty",
   "-1",
   "0"
  ],
  "reason": "Follow the branch just to the right of the vertical asymptote. Its outputs fall without bound; the horizontal asymptote describes a different limit.",
  "work": [
   "f(x)=-1-\\frac2{x+3}",
   "x\\to-3^+\\implies x+3\\to0^+\\implies f(x)\\to-\\infty"
  ],
  "graph": {
   "a": -3,
   "k": -1,
   "c": -2
  }
 },
 {
  "id": "va-cancel",
  "topic": "Vertical asymptotes",
  "stem": "Which set gives all vertical asymptotes?",
  "given": "H(x)=\\frac{(x-6)^2(x+2)}{(x-6)(x+2)^3}",
  "options": [
   "x=-2",
   "x=6",
   "x=-2,6",
   "x=0"
  ],
  "reason": "Cancel common factors. Only the factor with denominator multiplicity remaining creates a vertical asymptote.",
  "work": [
   "H(x)=\\frac{x-6}{(x+2)^2},\\quad x\\ne6,-2"
  ]
 },
 {
  "id": "va-sign-change",
  "topic": "Vertical asymptotes",
  "stem": "Which pair gives the left-hand and right-hand limits at x = 3?",
  "given": "A(x)=\\frac{-5}{x-3}",
  "options": [
   "(+\\infty,-\\infty)",
   "(-\\infty,+\\infty)",
   "(+\\infty,+\\infty)",
   "(-\\infty,-\\infty)"
  ],
  "reason": "A negative numerator divided by a small negative denominator is positive; on the other side it is negative.",
  "work": [
   "\\lim_{x\\to3^-}A(x)=+\\infty",
   "\\lim_{x\\to3^+}A(x)=-\\infty"
  ]
 },
 {
  "id": "va-even",
  "topic": "Vertical asymptotes",
  "stem": "What is the behavior on both sides of x = −6?",
  "given": "B(x)=\\frac{-7}{(x+6)^2}",
  "options": [
   "\\lim_{x\\to-6^-}B(x)=\\lim_{x\\to-6^+}B(x)=-\\infty",
   "\\lim_{x\\to-6^-}B(x)=\\lim_{x\\to-6^+}B(x)=+\\infty",
   "\\lim_{x\\to-6^-}B(x)=-\\infty,\\ \\lim_{x\\to-6^+}B(x)=+\\infty",
   "\\lim_{x\\to-6}B(x)=0"
  ],
  "reason": "The squared denominator is positive on both sides. The negative numerator makes both ends decrease without bound.",
  "work": [
   "(x+6)^2\\to0^+,\\qquad \\frac{-7}{0^+}\\to-\\infty"
  ]
 },
 {
  "id": "va-pick",
  "topic": "Vertical asymptotes",
  "stem": "Which function has a vertical asymptote at x = −3, not a hole there?",
  "given": "",
  "options": [
   "\\frac{x-2}{(x+3)^2}",
   "\\frac{x^2-9}{x+3}",
   "\\frac{(x+3)^2}{x+3}",
   "\\frac{x+3}{x^2+1}"
  ],
  "reason": "The correct numerator is nonzero at −3, while the denominator is zero. The other expressions have a hole or are defined there.",
  "work": [
   "(-3)-2=-5\\ne0"
  ]
 },
 {
  "id": "zeros-excluded",
  "topic": "Zeros and multiplicity",
  "stem": "Which set contains exactly the zeros of the original function?",
  "given": "Z(x)=\\frac{(x+6)(x-2)^2(x-4)}{(x+6)^2(x-4)}",
  "options": [
   "\\{2\\}",
   "\\{2,4\\}",
   "\\{-6,2\\}",
   "\\{-6,2,4\\}"
  ],
  "reason": "A zero must be an allowed input. The canceled input 4 is a hole, and −6 remains a vertical asymptote; neither is a zero.",
  "work": [
   "Z(x)=\\frac{(x-2)^2}{x+6},\\quad x\\ne-6,4",
   "Z(2)=0"
  ]
 },
 {
  "id": "graph-expression",
  "topic": "Reading behavior",
  "stem": "Which expression can produce the entire graph, including its excluded point?",
  "given": "",
  "options": [
   "\\frac{(x-1)(x+5)}{(x-1)(x+2)}",
   "\\frac{x+5}{x+2}",
   "\\frac{(x-1)(x+4)}{(x-1)(x+2)}",
   "\\frac{(x-1)(x+5)}{(x-1)(x-2)}"
  ],
  "reason": "Read all features together: vertical asymptote x = −2, horizontal asymptote y = 1, zero at −5, and an open circle at (1, 2).",
  "work": [
   "f(x)=\\frac{x+5}{x+2},\\quad x\\ne-2,1",
   "\\lim_{x\\to1}f(x)=2"
  ],
  "graph": {
   "a": -2,
   "k": 1,
   "c": 3,
   "hole": 1
  }
 },
 {
  "id": "graph-va",
  "topic": "Reading behavior",
  "stem": "Read the graph. Which pair lists its vertical and horizontal asymptotes?",
  "given": "",
  "options": [
   "x=2,\\ y=-3",
   "x=-3,\\ y=2",
   "x=-2,\\ y=3",
   "x=2,\\ y=3"
  ],
  "reason": "The branches approach the vertical line x = 2 and the horizontal line y = −3.",
  "work": [
   "f(x)=\\frac{2}{x-2}-3"
  ],
  "graph": {
   "a": 2,
   "k": -3,
   "c": 2
  }
 },
 {
  "id": "va-multiple",
  "topic": "Reading behavior",
  "stem": "Which inputs are vertical asymptotes after all cancellations?",
  "given": "J(x)=\\frac{(x+5)(x-1)}{(x+5)(x-2)^2(x+4)}",
  "options": [
   "x=-4,2",
   "x=-5,-4,2",
   "x=-5,1",
   "x=1,2"
  ],
  "reason": "The factor x + 5 cancels completely. The factors x − 2 and x + 4 remain in the denominator.",
  "work": [
   "J(x)=\\frac{x-1}{(x-2)^2(x+4)},\\quad x\\ne-5,2,-4"
  ]
 },
 {
  "id": "graph-hole-limit",
  "topic": "Holes and domain",
  "stem": "As x approaches −1, what value do the outputs approach, even though that point is missing?",
  "given": "\\lim_{x\\to-1}f(x)",
  "options": [
   "-3",
   "-1",
   "0",
   "-\\infty"
  ],
  "reason": "The curve approaches the height of the open circle from both sides. The function is undefined at the hole, but the finite limit still exists.",
  "work": [
   "\\lim_{x\\to-1}f(x)=-3,\\qquad f(-1)\\text{ undefined}"
  ],
  "graph": {
   "a": 3,
   "k": -2,
   "c": 4,
   "hole": -1
  }
 },
 {
  "id": "hole-domain",
  "topic": "Holes and domain",
  "stem": "Which equivalent representation retains the complete original domain?",
  "given": "L(x)=\\frac{(x-7)(x+1)}{(x-7)(x-3)}",
  "options": [
   "\\frac{x+1}{x-3},\\quad x\\ne3,7",
   "\\frac{x+1}{x-3},\\quad x\\ne3",
   "\\frac{x-3}{x+1},\\quad x\\ne-1,7",
   "\\frac{x+1}{x-3},\\quad x\\ne7"
  ],
  "reason": "Simplification does not restore an input excluded by the original denominator.",
  "work": [
   "(x-7)(x-3)\\ne0\\implies x\\ne7,3"
  ]
 },
 {
  "id": "hole-vs-zero",
  "topic": "Holes and domain",
  "stem": "Which statement correctly identifies the excluded input x = −2?",
  "given": "M(x)=\\frac{(x+2)^2}{(x+2)(x-5)}",
  "options": [
   "\\text{Hole at }(-2,0)",
   "\\text{Zero at }x=-2",
   "\\text{Vertical asymptote at }x=-2",
   "M(-2)=0"
  ],
  "reason": "A finite limiting value of zero is not a zero of the original function when that input is excluded.",
  "work": [
   "M(x)=\\frac{x+2}{x-5},\\quad x\\ne-2,5",
   "\\lim_{x\\to-2}M(x)=0"
  ]
 },
 {
  "id": "hole-limit",
  "topic": "Holes and domain",
  "stem": "Which statement distinguishes a finite limit from a function value?",
  "given": "N(x)=\\frac{x^2+3x-10}{x^2-4}",
  "options": [
   "\\lim_{x\\to2}N(x)=\\frac74,\\quad N(2)\\text{ undefined}",
   "N(2)=\\frac74",
   "\\lim_{x\\to2}N(x)=0",
   "\\lim_{x\\to2}N(x)=\\infty"
  ],
  "reason": "Cancel x − 2, evaluate the remaining quotient at 2, and keep the exclusion in the original domain.",
  "work": [
   "N(x)=\\frac{(x+5)(x-2)}{(x-2)(x+2)}",
   "\\lim_{x\\to2}N(x)=\\frac{2+5}{2+2}=\\frac74"
  ]
 },
 {
  "id": "equiv-divide",
  "topic": "Equivalent forms",
  "stem": "Which expression agrees with P wherever P is defined?",
  "given": "P(x)=\\frac{2x^2-3x+7}{x-2}",
  "options": [
   "2x+1+\\frac9{x-2}",
   "2x+1-\\frac9{x-2}",
   "2x-7+\\frac9{x-2}",
   "2x+1+\\frac7{x-2}"
  ],
  "reason": "Multiply the divisor by the quotient and add the remainder to recover the numerator.",
  "work": [
   "(x-2)(2x+1)+9=2x^2-3x+7"
  ]
 },
 {
  "id": "equiv-slant",
  "topic": "Equivalent forms",
  "stem": "Which line is the slant asymptote?",
  "given": "U(x)=\\frac{-3x^2+10x-5}{x-3}",
  "options": [
   "y=-3x+1",
   "y=-3x-1",
   "y=3x+1",
   "y=-3"
  ],
  "reason": "The quotient is −3x + 1 and the remainder term approaches zero.",
  "work": [
   "U(x)=-3x+1-\\frac2{x-3}"
  ]
 },
 {
  "id": "equiv-binomial",
  "topic": "Equivalent forms",
  "stem": "Which polynomial is the expansion of the given expression?",
  "given": "W(x)=(2x-1)^3",
  "options": [
   "8x^3-12x^2+6x-1",
   "8x^3-1",
   "8x^3+12x^2+6x+1",
   "8x^3-6x^2+3x-1"
  ],
  "reason": "Use the cubic binomial coefficients 1, 3, 3, 1. Keep the powers of 2 and the alternating signs.",
  "work": [
   "(2x-1)^3=(2x)^3-3(2x)^2+3(2x)-1",
   "W(x)=8x^3-12x^2+6x-1"
  ]
 },
 {
  "id": "end-cancellation",
  "topic": "End behavior",
  "stem": "After the highest-degree terms cancel, which horizontal asymptote remains?",
  "given": "F(x)=\\frac{(2x-1)^3-8x^3+12x^2}{3x+5}",
  "options": [
   "y=2",
   "y=-4",
   "y=0",
   "\\text{No horizontal asymptote}"
  ],
  "reason": "Expand before comparing degrees. Both the cubic and quadratic terms cancel, leaving a linear numerator.",
  "work": [
   "(2x-1)^3=8x^3-12x^2+6x-1",
   "F(x)=\\frac{6x-1}{3x+5}",
   "\\lim_{x\\to\\pm\\infty}F(x)=\\frac63=2"
  ]
 },
 {
  "id": "sign-nonpositive",
  "topic": "Signs and inequalities",
  "stem": "Which interval gives exactly the inputs where the output is nonpositive?",
  "given": "Q(x)=\\frac{(x+4)(x-1)}{(x-3)^2}",
  "options": [
   "[-4,1]",
   "(-\\infty,-4]\\cup[1,\\infty)",
   "(-4,1)",
   "[-4,3)"
  ],
  "reason": "The squared denominator is positive wherever defined. The two numerator factors have opposite signs between their zeros; include the zeros for a nonpositive inequality.",
  "work": [
   "(x+4)(x-1)\\le0\\iff -4\\le x\\le1",
   "x=3\\text{ is excluded but is outside this interval}"
  ]
 },
 {
  "id": "graph-trend",
  "topic": "Reading behavior",
  "stem": "On the branch to the right of x = −1, how do the outputs and their rate of change behave as x increases?",
  "given": "",
  "options": [
   "\\text{Increasing at a decreasing rate}",
   "\\text{Increasing at an increasing rate}",
   "\\text{Decreasing at a decreasing rate}",
   "\\text{Decreasing at an increasing rate}"
  ],
  "reason": "Moving right, the curve rises but becomes flatter. Equal steps in x give positive increases that get smaller.",
  "work": [
   "f(0)=1,\\quad f(1)=\\frac52,\\quad f(2)=3",
   "\\Delta y:\\ \\frac32,\\ \\frac12"
  ],
  "graph": {
   "a": -1,
   "k": 4,
   "c": -3
  }
 },
 {
  "id": "sign-positive",
  "topic": "Signs and inequalities",
  "stem": "On which set of inputs is the function positive?",
  "given": "P(x)=\\frac{x+4}{x-1}",
  "options": [
   "(-\\infty,-4)\\cup(1,\\infty)",
   "(-4,1)",
   "(-\\infty,-4]\\cup[1,\\infty)",
   "(-\\infty,1)"
  ],
  "reason": "The numerator and denominator have the same sign outside the two critical inputs. A zero is not positive, and an undefined input is never included.",
  "work": [
   "x=-4:\\ P(x)=0;\\qquad x=1:\\ P(x)\\text{ undefined}",
   "P(x)>0\\iff x<-4\\ \\text{or}\\ x>1"
  ]
 },
 {
  "id": "construct-numerator",
  "topic": "Equivalent forms",
  "stem": "Choose N(x) so that the rational function has a hole at x = −4, a vertical asymptote at x = 2, and horizontal asymptote y = −2.",
  "given": "R(x)=\\frac{N(x)}{(x+4)(x-2)}",
  "options": [
   "N(x)=-2(x+4)(x-5)",
   "N(x)=-2(x-2)(x-5)",
   "N(x)=-2(x+4)",
   "N(x)=2(x+4)(x-5)"
  ],
  "reason": "All three conditions must hold: cancel x + 4 completely, retain x − 2 below, and use equal degrees with leading-coefficient ratio −2.",
  "work": [
   "R(x)=-2\\frac{x-5}{x-2},\\quad x\\ne-4,2",
   "\\lim_{x\\to\\pm\\infty}R(x)=-2"
  ]
 }
] as const
