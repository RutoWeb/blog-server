const express = require('express')
const router = express.Router()
const { readJsonFile, writeJsonFile } = require('../utils/db')
const { authMiddleware } = require('../middleware/auth')

router.get('/list', async (req, res) => {
  try {
    const categories = await readJsonFile('category')
    const articles = await readJsonFile('article')

    // 计算每个分类的文章数量
    const categoriesWithCount = categories.map(category => {
      const count = articles.filter(article => article.categoryId == category.id).length
      return {
        ...category,
        count
      }
    })

    res.json({ code: 200, msg: '获取成功', data: categoriesWithCount })
  } catch (error) {
    res.json({ code: 500, msg: '获取失败', data: null })
  }
})

router.post('/add', authMiddleware, async (req, res) => {
  try {
    const categories = await readJsonFile('category')
    const newCategory = {
      id: Date.now(),
      ...req.body,
      createTime: new Date().toISOString()
    }
    categories.push(newCategory)
    await writeJsonFile('category', categories)
    res.json({ code: 200, msg: '添加成功', data: newCategory })
  } catch (error) {
    res.json({ code: 500, msg: '添加失败', data: null })
  }
})

router.put('/update/:id', authMiddleware, async (req, res) => {
  try {
    const categories = await readJsonFile('category')
    const index = categories.findIndex(c => c.id == req.params.id)

    if (index === -1) {
      return res.json({ code: 500, msg: '分类不存在', data: null })
    }

    categories[index] = { ...categories[index], ...req.body }
    await writeJsonFile('category', categories)
    res.json({ code: 200, msg: '更新成功', data: categories[index] })
  } catch (error) {
    res.json({ code: 500, msg: '更新失败', data: null })
  }
})

router.delete('/delete/:id', authMiddleware, async (req, res) => {
  try {
    const categories = await readJsonFile('category')
    const index = categories.findIndex(c => c.id == req.params.id)

    if (index === -1) {
      return res.json({ code: 500, msg: '分类不存在', data: null })
    }

    categories.splice(index, 1)
    await writeJsonFile('category', categories)
    res.json({ code: 200, msg: '删除成功', data: null })
  } catch (error) {
    res.json({ code: 500, msg: '删除失败', data: null })
  }
})

module.exports = router
