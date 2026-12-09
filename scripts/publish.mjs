import { readFileSync } from 'node:fs'

const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN
if (repo !== 'FenLynn/tv-bilibili-probe' || !token) throw Error('Repository-scoped publishing context required')
const path = 'data/450057491.json', content = readFileSync(path)
if (content.length > 90000) throw Error('Snapshot exceeds size limit')
const snapshot = JSON.parse(content.toString('utf8')), now = Date.now()
if (snapshot.schemaVersion !== 1 || snapshot.uid !== '450057491' || snapshot.authMode !== 'anonymous' || snapshot.source !== 'github-actions-grpc' || !Number.isSafeInteger(snapshot.fetchedAt) || snapshot.fetchedAt > now + 300000 || snapshot.fetchedAt < now - 7 * 86400000 || !Array.isArray(snapshot.items) || !snapshot.items.length || snapshot.items.length > 60) throw Error('Verified recent snapshot required')
for (const item of snapshot.items) if (item.ownerUid !== snapshot.uid || !/^BV[0-9A-Za-z]{10}$/.test(item.id) || !Number.isSafeInteger(item.published) || item.published <= 0 || item.published * 1000 > now + 300000) throw Error('Invalid snapshot video')
const url = `https://api.github.com/repos/${repo}/contents/${path}`
const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json', 'User-Agent': 'public-upload-snapshot' }
const previous = await fetch(url, { headers, signal: AbortSignal.timeout(15000) })
if (!previous.ok && previous.status !== 404) throw Error('Cannot read snapshot revision: ' + previous.status)
const sha = previous.ok ? (await previous.json()).sha : undefined
const response = await fetch(url, { method: 'PUT', headers, signal: AbortSignal.timeout(15000), body: JSON.stringify({ message: 'Update verified public upload snapshot', branch: 'main', content: content.toString('base64'), ...(sha ? { sha } : {}) }) })
if (!response.ok) throw Error('Snapshot publish failed: ' + response.status)
console.log('Published verified public metadata to the independent repository.')
