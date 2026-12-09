import { readFileSync } from 'node:fs'

const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN
if (repo !== 'FenLynn/tv-bilibili-probe' || !token) throw Error('Repository-scoped publishing context required')
const path = 'data/450057491.json', content = readFileSync(path)
if (content.length > 30000) throw Error('Snapshot exceeds size limit')
const url = `https://api.github.com/repos/${repo}/contents/${path}`
const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json', 'User-Agent': 'public-upload-snapshot' }
const previous = await fetch(url, { headers, signal: AbortSignal.timeout(15000) })
if (!previous.ok && previous.status !== 404) throw Error('Cannot read snapshot revision: ' + previous.status)
const sha = previous.ok ? (await previous.json()).sha : undefined
const response = await fetch(url, { method: 'PUT', headers, signal: AbortSignal.timeout(15000), body: JSON.stringify({ message: 'Update verified public upload snapshot', branch: 'main', content: content.toString('base64'), ...(sha ? { sha } : {}) }) })
if (!response.ok) throw Error('Snapshot publish failed: ' + response.status)
console.log('Published verified public metadata to the independent repository.')
