const express = require('express')
const router = express.Router()
const { readJsonFile, writeJsonFile } = require('../utils/db')
const { authMiddleware } = require('../middleware/auth')

router.get('/list', async (req, res) => {
  try {
    const tags = await readJsonFile('tag')
    const articles = await readJsonFile('article')

    // 计算每个标签的文章数量
    const tagsWithCount = tags.map(tag => {
      const count = articles.filter(article => article.tags && article.tags.includes(tag.id)).length
      return {
        ...tag,
        count
      }
    })

    res.json({ code: 200, msg: '获取成功', data: tagsWithCount })
  } catch (error) {
    res.json({ code: 500, msg: '获取失败', data: null })
  }
})

router.post('/add', authMiddleware, async (req, res) => {
  try {
    const tags = await readJsonFile('tag')
    const newTag = {
      id: Date.now(),
      ...req.body,
      createTime: new Date().toISOString()
    }
    tags.push(newTag)
    await writeJsonFile('tag', tags)
    res.json({ code: 200, msg: '添加成功', data: newTag })
  } catch (error) {
    res.json({ code: 500, msg: '添加失败', data: null })
  }
})

router.put('/update/:id', authMiddleware, async (req, res) => {
  try {
    const tags = await readJsonFile('tag')
    const index = tags.findIndex(t => t.id == req.params.id)

    if (index === -1) {
      return res.json({ code: 500, msg: '标签不存在', data: null })
    }

    tags[index] = { ...tags[index], ...req.body }
    await writeJsonFile('tag', tags)
    res.json({ code: 200, msg: '更新成功', data: tags[index] })
  } catch (error) {
    res.json({ code: 500, msg: '更新失败', data: null })
  }
})

router.delete('/delete/:id', authMiddleware, async (req, res) => {
  try {
    const tags = await readJsonFile('tag')
    const index = tags.findIndex(t => t.id == req.params.id)

    if (index === -1) {
      return res.json({ code: 500, msg: '标签不存在', data: null })
    }

    tags.splice(index, 1)
    await writeJsonFile('tag', tags)
    res.json({ code: 200, msg: '删除成功', data: null })
  } catch (error) {
    res.json({ code: 500, msg: '删除失败', data: null })
  }
})

module.exports = router
