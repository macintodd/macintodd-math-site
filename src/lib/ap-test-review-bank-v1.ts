/* Original practice items. No source assessments or excerpts are published. */
export const legacyReviewBank = [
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
  "id": "end-parameter",
  "topic": "End behavior",
  "stem": "Which value of c produces the stated horizontal asymptote?",
  "given": "F(x)=\\frac{cx^3+9}{8x^3-5},\\qquad y=\\frac34",
  "options": [
   "c=6",
   "c=8",
   "c=\\frac{3}{32}",
   "c=3"
  ],
  "reason": "Set the leading-coefficient ratio equal to the asymptote height.",
  "work": [
   "\\frac c8=\\frac34\\implies c=6"
  ]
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
  "id": "table-limits",
  "topic": "Reading behavior",
  "stem": "Which statement is supported by the nearby values?",
  "given": "",
  "options": [
   "\\lim_{x\\to1^-}f(x)=+\\infty,\\ \\lim_{x\\to1^+}f(x)=-\\infty",
   "\\lim_{x\\to1}f(x)=0",
   "\\lim_{x\\to1}f(x)=+\\infty",
   "\\lim_{x\\to1}f(x)=-\\infty"
  ],
  "reason": "The outputs grow positive on the left and negative on the right. Opposite signs rule out a common infinite limit.",
  "work": [
   "f(x)=\\frac{-3}{x-1}\\ \\text{is consistent with these values}"
  ],
  "table": [
   [
    "0.9",
    "30"
   ],
   [
    "0.99",
    "300"
   ],
   [
    "1",
    "undefined"
   ],
   [
    "1.01",
    "−300"
   ],
   [
    "1.1",
    "−30"
   ]
  ]
 },
 {
  "id": "table-even",
  "topic": "Reading behavior",
  "stem": "Which formula matches every entry of this table?",
  "given": "",
  "options": [
   "f(x)=\\frac{2}{(x-4)^2}",
   "f(x)=\\frac{2}{x-4}",
   "f(x)=\\frac{-2}{(x-4)^2}",
   "f(x)=2(x-4)^2"
  ],
  "reason": "Squaring gives the same positive output at equal distances on both sides. Substitution verifies the scale.",
  "work": [
   "f(3.5)=\\frac2{(-0.5)^2}=8"
  ],
  "table": [
   [
    "3",
    "2"
   ],
   [
    "3.5",
    "8"
   ],
   [
    "4",
    "undefined"
   ],
   [
    "4.5",
    "8"
   ],
   [
    "5",
    "2"
   ]
  ]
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
  "id": "hole-coordinate",
  "topic": "Holes and domain",
  "stem": "Where is the removable discontinuity?",
  "given": "K(x)=\\frac{x^2-16}{x-4}",
  "options": [
   "(4,8)",
   "(4,0)",
   "(-4,0)",
   "(0,4)"
  ],
  "reason": "The canceled input is still excluded. The reduced function x + 4 approaches 8 there.",
  "work": [
   "K(x)=x+4,\\quad x\\ne4",
   "\\lim_{x\\to4}K(x)=8"
  ]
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
  "id": "equiv-remainder",
  "topic": "Equivalent forms",
  "stem": "What is the remainder when p(x) is divided by x − 3?",
  "given": "p(x)=x^3-4x^2+2x+9",
  "options": [
   "6",
   "0",
   "−6",
   "12"
  ],
  "reason": "The remainder theorem gives p(3). A nonzero remainder means x − 3 is not a factor.",
  "work": [
   "p(3)=27-36+6+9=6"
  ]
 },
 {
  "id": "model-inverse",
  "topic": "Models and applications",
  "stem": "A sensor signal is inversely proportional to the square of distance. It reads 54 units at 2 meters. What does it read at 6 meters?",
  "given": "S(d)=\\frac{k}{d^2}",
  "options": [
   "6",
   "18",
   "162",
   "486"
  ],
  "reason": "Tripling distance divides an inverse-square output by nine.",
  "work": [
   "k=54(2^2)=216",
   "S(6)=\\frac{216}{36}=6"
  ]
 },
 {
  "id": "model-rate",
  "topic": "Models and applications",
  "stem": "A cooling model gives temperature in degrees Celsius t minutes after cooling begins. What is its average rate of change from t = 1 to t = 5, in degrees Celsius per minute?",
  "given": "T(t)=20+\\frac{60}{t+1}",
  "options": [
   "−5",
   "5",
   "−20",
   "−10"
  ],
  "reason": "Average rate of change is change in output divided by change in input, not the final temperature.",
  "work": [
   "T(1)=50,\\quad T(5)=30",
   "\\frac{30-50}{5-1}=-5"
  ]
 },
 {
  "id": "model-regression",
  "topic": "Models and applications",
  "stem": "A greenhouse records plant mass (grams) t weeks after planting. Use linear regression on all five data pairs. At approximately what week does the fitted model predict 35 grams? Round to two decimals.",
  "given": "",
  "options": [
   "6.61",
   "5.00",
   "6.14",
   "8.86"
  ],
  "reason": "The least-squares model uses all data, not just the endpoints. Solve the fitted linear equation for the target output.",
  "work": [
   "\\widehat M(t)=3.6t+11.2",
   "t=\\frac{35-11.2}{3.6}\\approx6.61"
  ],
  "calc": true,
  "table": [
   [
    "0",
    "11"
   ],
   [
    "1",
    "15"
   ],
   [
    "2",
    "18"
   ],
   [
    "3",
    "23"
   ],
   [
    "4",
    "25"
   ]
  ]
 },
 {
  "id": "model-piecewise",
  "topic": "Models and applications",
  "stem": "A workshop charges $28 for up to 3 hours of tool rental and $6 per additional hour. Which model gives cost C(h), for h ≥ 0?",
  "given": "",
  "options": [
   "C(h)=\\begin{cases}28&0\\le h\\le3\\\\28+6(h-3)&h>3\\end{cases}",
   "C(h)=\\begin{cases}28&0\\le h\\le3\\\\28+6h&h>3\\end{cases}",
   "C(h)=28+6(h+3)",
   "C(h)=6h"
  ],
  "reason": "Only hours beyond the included three create the extra charge. Both pieces agree at the threshold.",
  "work": [
   "C(5)=28+6(5-3)=40"
  ]
 }
] as const
