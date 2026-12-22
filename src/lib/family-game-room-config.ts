// Firebase web settings for the FAMILY game room project "macintodd-family" (not a classroom project).
// These values are public by design; the database rules (docs/family-game-room.rules.json) are what protect the data.
// Set to null to run in practice mode (works only between tabs on one device). ?practice=1 also forces practice mode.
export const familyFirebaseConfig: Record<string, string> | null = {
  apiKey: 'AIzaSyB0kT94ESujMhXAWHE3pVsy8cQA3hGk_zM',
  authDomain: 'macintodd-family.firebaseapp.com',
  databaseURL: 'https://macintodd-family-default-rtdb.firebaseio.com',
  projectId: 'macintodd-family',
  storageBucket: 'macintodd-family.firebasestorage.app',
  messagingSenderId: '4546384633',
  appId: '1:4546384633:web:bb87a922a79f0f975c8828',
}
