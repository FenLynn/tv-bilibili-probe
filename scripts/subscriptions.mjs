import {readFileSync,appendFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export function collectionUids(registry,requested=''){
  if(registry?.schemaVersion!==1||!Array.isArray(registry.uids)||registry.uids.length>50||registry.uids.some(uid=>typeof uid!=='string'||!/^[1-9]\d{0,19}$/.test(uid)))throw Error('Invalid subscription registry')
  const uids=requested?requested.split(',').map(uid=>uid.trim()):registry.uids
  if(uids.length>50||uids.some(uid=>!/^[1-9]\d{0,19}$/.test(uid)))throw Error('Invalid requested owners')
  return [...new Set(uids)]
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const uids=collectionUids(JSON.parse(readFileSync('subscriptions.json','utf8')),process.env.REQUESTED_UIDS||'');if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'uids='+JSON.stringify(uids)+'\n');console.log(JSON.stringify({owners:uids.length,cookieUsed:false}))}
