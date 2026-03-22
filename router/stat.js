const express = require('express')
const router = express.Router()
const { readJsonFile, writeJsonFile } = require('../utils/db')

router.get('/overview', async (req, res) => {
  try {
    const stat = await readJsonFile('stat')
    const articles = await readJsonFile('article')
    const comments = await readJsonFile('comment')
    
    stat.articleCount = articles.length
    stat.commentCount = comments.filter(c => c.status === 1).length
    
    await writeJsonFile('stat', stat)
    
    res.json({ code: 200, msg: '获取成功', data: stat })
  } catch (error) {
    res.json({ code: 500, msg: '获取失败', data: null })
  }
})

router.post('/view', async (req, res) => {
  try {
    const stat = await readJsonFile('stat')
    stat.views = (stat.views || 0) + 1
    await writeJsonFile('stat', stat)
    res.json({ code: 200, msg: '统计成功', data: stat })
  } catch (error) {
    res.json({ code: 500, msg: '统计失败', data: null })
  }
})

router.post('/visitor', async (req, res) => {
  try {
    const stat = await readJsonFile('stat')
    stat.visitors = (stat.visitors || 0) + 1
    await writeJsonFile('stat', stat)
    res.json({ code: 200, msg: '统计成功', data: stat })
  } catch (error) {
    res.json({ code: 500, msg: '统计失败', data: null })
  }
})

module.exports = router
