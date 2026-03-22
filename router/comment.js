const express = require('express')
const router = express.Router()
const { readJsonFile, writeJsonFile } = require('../utils/db')
const { authMiddleware } = require('../middleware/auth')

router.get('/list', async (req, res) => {
  try {
    const { page = 1, pageSize = 10, articleId, status } = req.query
    let comments = await readJsonFile('comment')
    
    if (articleId) {
      comments = comments.filter(c => c.articleId == articleId)
    }
    if (status !== undefined) {
      comments = comments.filter(c => c.status == status)
    }
    
    comments.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
    const total = comments.length
    const start = (page - 1) * pageSize
    const list = comments.slice(start, start + parseInt(pageSize))
    
    res.json({ code: 200, msg: '获取成功', data: { list, total, page: parseInt(page), pageSize: parseInt(pageSize) } })
  } catch (error) {
    res.json({ code: 500, msg: '获取失败', data: null })
  }
})

router.post('/add', async (req, res) => {
  try {
    const comments = await readJsonFile('comment')
    const newComment = {
      id: Date.now(),
      ...req.body,
      status: 0,
      createTime: new Date().toISOString()
    }
    comments.push(newComment)
    await writeJsonFile('comment', comments)
    res.json({ code: 200, msg: '评论成功，等待审核', data: newComment })
  } catch (error) {
    res.json({ code: 500, msg: '评论失败', data: null })
  }
})

router.put('/audit/:id', authMiddleware, async (req, res) => {
  try {
    const comments = await readJsonFile('comment')
    const index = comments.findIndex(c => c.id == req.params.id)
    
    if (index === -1) {
      return res.json({ code: 500, msg: '评论不存在', data: null })
    }
    
    comments[index].status = req.body.status
    await writeJsonFile('comment', comments)
    res.json({ code: 200, msg: '审核成功', data: comments[index] })
  } catch (error) {
    res.json({ code: 500, msg: '审核失败', data: null })
  }
})

router.delete('/delete/:id', authMiddleware, async (req, res) => {
  try {
    const comments = await readJsonFile('comment')
    const index = comments.findIndex(c => c.id == req.params.id)
    
    if (index === -1) {
      return res.json({ code: 500, msg: '评论不存在', data: null })
    }
    
    comments.splice(index, 1)
    await writeJsonFile('comment', comments)
    res.json({ code: 200, msg: '删除成功', data: null })
  } catch (error) {
    res.json({ code: 500, msg: '删除失败', data: null })
  }
})

module.exports = router
