/** Public browser embedding key supplied by the site owner. This is not an account password or server secret. */
export const desmosApiKey=process.env.NEXT_PUBLIC_DESMOS_API_KEY||'eeb5a5f7bcc84a379aaf42d23fe77111'
export const desmosScript=`https://www.desmos.com/api/v1.12/calculator.js?apiKey=${encodeURIComponent(desmosApiKey)}`
