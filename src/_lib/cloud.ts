import { initializeApp } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  browserSessionPersistence,
  browserLocalPersistence,
  setPersistence,
} from 'firebase/auth'
import { getFirestore, doc, onSnapshot, runTransaction } from 'firebase/firestore'
import { decode, encode } from './transfer'
import { initialProgress, type Progress } from './progress'
import config from '../firebase-config.json'

const app = initializeApp(config)
const auth = getAuth(app)
const db = getFirestore(app)
const ref = (id: string) => doc(db, 'earthRenew', id)
export async function login(remember: boolean) {
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  await signInWithPopup(auth, provider)
}
export const logout = () => signOut(auth)
export async function observe(change: (uid: string) => void) {
  return onAuthStateChanged(auth, (u) => change(u?.uid ?? ''))
}
export const accountEmail = () => auth.currentUser?.email
export function listen(
  uid: string,
  receive: (p: Progress, backup?: Progress) => void,
  error: () => void,
) {
  return onSnapshot(
    ref(uid),
    { includeMetadataChanges: true },
    (snap) => {
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return
      try {
        const data = snap.data()
        receive(
          data ? decode(data.record) : initialProgress,
          data?.backup ? decode(data.backup) : undefined,
        )
      } catch {
        error()
      }
    },
    error,
  )
}
export function update(uid: string, fn: (p: Progress) => Progress, expected: Progress, backup: boolean) {
  const r = ref(uid)
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(r)
    const current = snap.exists() ? decode(snap.get('record')) : initialProgress
    if (encode(current) !== encode(expected)) throw Error('changed')
    const p = fn(current)
    const record = encode(p)
    if (record.length > 32000) throw Error('size')
    tx.set(r, backup ? { record, backup: encode(current) } : { record }, { merge: true })
    return p
  })
}
