import type { NextConfig } from 'next'
const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/apps/beta/guided-desmos-transformations.html', missing: [{type:'query',key:'embedded',value:'1'}], destination:'/apps/beta/guided-desmos-transformations', permanent:false },
      { source: '/assignments/unit1a', destination: '/courses/algebra-2/one-step-equations', permanent: true },
      { source: '/apps/quadratic-formula', destination: '/apps', permanent: false },
      { source: '/progress', destination: '/', permanent: false },
    ]
  },
  // Google sign-in on phones (Dec 19, 2026): mobile browsers block the firebaseapp.com sign-in page from reaching its
  // storage ("Unable to save initial state"). Serving Firebase's auth pages from our own domain fixes that (Firebase's
  // redirect best practices, option 3). s1-extra-practice-store.ts uses this domain as authDomain on macintodd.net.
  async rewrites() {
    return [
      { source: '/__/auth/:path*', destination: 'https://card-clash-ccb27.firebaseapp.com/__/auth/:path*' },
      { source: '/__/firebase/:path*', destination: 'https://card-clash-ccb27.firebaseapp.com/__/firebase/:path*' },
      { source: '/shop', destination: '/shop/index.html' },
    ]
  },
  async headers() {
    return [
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      ] },
      { source: '/materials/:path*', headers: [
        { key: 'Content-Disposition', value: 'inline' },
        { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
      ] },
    ]
  },
}
export default nextConfig
