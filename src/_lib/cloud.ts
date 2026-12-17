import {initializeApp} from 'firebase/app';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,browserSessionPersistence,setPersistence} from 'firebase/auth';
import {getFirestore,doc,onSnapshot,runTransaction} from 'firebase/firestore';
import {decode,encode} from './transfer';
import {initialProgress,type Progress} from './progress';
import config from '../firebase-config.json';

const app=initializeApp(config);
const auth=getAuth(app);
const db=getFirestore(app);
const ref=(id:string)=>doc(db,'earthRenew',id);
export async function login(){
  const provider=new GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});
  await signInWithPopup(auth,provider);
}
export const logout=()=>signOut(auth);
export async function observe(change:(uid:string)=>void){
  await setPersistence(auth,browserSessionPersistence);
  return onAuthStateChanged(auth,u=>change(u?.uid??''));
}
export function listen(uid:string,receive:(p:Progress|null)=>void,error:()=>void){
  return onSnapshot(ref(uid),{includeMetadataChanges:true},snap=>{
    if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
    try{receive(snap.exists()?decode(snap.get('record')):null);}catch{error();}
  },error);
}
export function update(uid:string,fn:(p:Progress)=>Progress,create=false){
  const r=ref(uid);
  return runTransaction(db,async tx=>{
    const snap=await tx.get(r);
    if(snap.exists()&&create)return decode(snap.get('record'));
    const p=fn(snap.exists()?decode(snap.get('record')):initialProgress);
    tx.set(r,{record:encode(p)});
    return p;
  });
}
