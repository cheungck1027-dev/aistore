/**
 * 一次性腳本：插入示範留言 + 建立 comments/votes 表
 * 執行方式：node seed-comments.mjs
 */

const SUPABASE_URL = 'https://rgsrcnujdaeaoqwyovnc.supabase.co'
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnc3JjbnVqZGFlYW9xd3lvdm5jIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTI2OTQyMSwiZXhwIjoyMDkwODQ1NDIxfQ.HI4V9DIaROsgW8nvd38aGeMZBoEGRIlkrm6ZVOmbcRo'

const headers = {
  'apikey': SERVICE_ROLE_KEY,
  'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=minimal'
}

async function api(method, path, body) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    method, headers,
    body: body ? JSON.stringify(body) : undefined
  })
  const text = await res.text()
  try { return { ok: res.ok, status: res.status, data: JSON.parse(text) } }
  catch { return { ok: res.ok, status: res.status, data: text } }
}

async function main() {
  console.log('🔗 連接 Supabase...\n')

  // 1. 取得所有作品
  const { ok: pOk, data: projects } = await api('GET', '/projects?select=id,title,comment_count&status=eq.active')
  if (!pOk || !Array.isArray(projects)) {
    console.error('❌ 無法讀取 projects:', projects)
    process.exit(1)
  }
  console.log(`✅ 找到 ${projects.length} 個作品`)

  // 2. 確認 comments 表存在
  const { ok: cOk, data: cCheck } = await api('GET', '/comments?select=id&limit=1')
  if (!cOk) {
    console.log('\n⚠️  comments 表不存在或有問題:', cCheck?.message ?? cCheck)
    console.log('\n請先在 Supabase SQL Editor 執行 AI_SHARE 資料夾的 修復留言系統.sql 檔案')
    console.log('然後再重新執行此腳本')
    process.exit(1)
  }
  console.log('✅ comments 表存在')

  // 3. 確認 votes 表存在
  const { ok: vOk } = await api('GET', '/votes?select=id&limit=1')
  if (!vOk) {
    console.log('⚠️  votes 表不存在，請執行 修復留言系統.sql')
    process.exit(1)
  }
  console.log('✅ votes 表存在\n')

  // 4. 示範留言資料
  const FAKE_USERS = [
    '00000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000004',
    '00000000-0000-0000-0000-000000000005',
  ]

  const commentTemplates = [
    ['好正！佢嘅 AI 功能真係好實用，已經收藏埋！', '我都係用同一個工具整，繼續加油！'],
    ['創意十足，以後記得分享更多教程！', '效果出乎意料咁好，值得投票！'],
    ['簡單易用，介面設計得好靚！', '好有香港特色！支持 🙌'],
    ['有冇計劃加入深色模式？', '試咗，真係好用！強力推薦'],
    ['點解我之前唔知道有呢個？', '已經分享俾朋友喇！'],
  ]

  let inserted = 0
  for (let i = 0; i < projects.length; i++) {
    const project = projects[i]
    const comments = commentTemplates[i % commentTemplates.length]

    for (let j = 0; j < comments.length; j++) {
      const userId = FAKE_USERS[(i + j) % FAKE_USERS.length]
      const createdAt = new Date(Date.now() - (i * 8 + j * 3) * 3600000).toISOString()

      // Use Prefer: resolution=ignore-duplicates to avoid errors if already exists
      const res = await fetch(`${SUPABASE_URL}/rest/v1/comments`, {
        method: 'POST',
        headers: { ...headers, 'Prefer': 'return=minimal,resolution=ignore-duplicates' },
        body: JSON.stringify({
          user_id: userId,
          project_id: project.id,
          content: comments[j],
          created_at: createdAt,
        })
      })

      if (res.status === 201 || res.status === 200 || res.status === 204) {
        inserted++
      } else {
        const err = await res.text()
        console.log(`  ⚠️  留言插入失敗 (${res.status}): ${err.slice(0, 100)}`)
      }
    }
    console.log(`  ✅ ${project.title.slice(0, 20)} — 已加留言`)
  }

  console.log(`\n🎉 完成！插入 ${inserted} 條示範留言`)
  console.log('重新整理瀏覽器，點開任何作品就可以見到留言了')
}

main().catch(err => {
  console.error('❌ 錯誤:', err.message)
  process.exit(1)
})
