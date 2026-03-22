const express = require('express')
const router = express.Router()
const { readJsonFile, writeJsonFile } = require('../utils/db')
const { authMiddleware } = require('../middleware/auth')
const multer = require('multer')
const path = require('path')

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'))
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `article_${Date.now()}${ext}`)
  }
})
const upload = multer({ storage })

router.post('/upload', upload.single('cover'), (req, res) => {
  if (!req.file) {
    return res.json({ code: 500, msg: '上传失败', data: null })
  }
  res.json({ code: 200, msg: '上传成功', data: `/uploads/${req.file.filename}` })
})

router.get('/list', async (req, res) => {
  try {
    const { page = 1, pageSize = 10, category, tag, keyword } = req.query
    let articles = await readJsonFile('article')

    if (category) {
      articles = articles.filter(a => a.categoryId == category)
    }
    if (tag) {
      articles = articles.filter(a => a.tags && a.tags.includes(parseInt(tag)))
    }
    if (keyword) {
      articles = articles.filter(a => a.title.includes(keyword) || a.content.includes(keyword))
    }

    // 获取标签和分类信息
    const tags = await readJsonFile('tag')
    const categories = await readJsonFile('category')

    // 添加tagNames和categoryName字段
    articles = articles.map(article => {
      // 添加tagNames字段
      if (article.tags && article.tags.length > 0) {
        const tagNames = article.tags.map(tagId => {
          const tag = tags.find(t => t.id == tagId)
          return tag ? tag.name : ''
        }).filter(Boolean)
        article.tagNames = tagNames.join(',')
      } else {
        article.tagNames = ''
      }

      // 添加categoryName字段
      if (article.categoryId) {
        const category = categories.find(c => c.id == article.categoryId)
        article.categoryName = category ? category.name : ''
      } else {
        article.categoryName = ''
      }

      return article
    })

    articles.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
    const total = articles.length
    const start = (page - 1) * pageSize
    const list = articles.slice(start, start + parseInt(pageSize))

    res.json({ code: 200, msg: '获取成功', data: { list, total, page: parseInt(page), pageSize: parseInt(pageSize) } })
  } catch (error) {
    res.json({ code: 500, msg: '获取失败', data: null })
  }
})

router.get('/detail/:id', async (req, res) => {
  try {
    const articles = await readJsonFile('article')
    const article = articles.find(a => a.id == req.params.id)

    if (!article) {
      return res.json({ code: 500, msg: '文章不存在', data: null })
    }

    // 获取标签和分类信息
    const tags = await readJsonFile('tag')
    const categories = await readJsonFile('category')

    // 添加tagNames字段
    if (article.tags && article.tags.length > 0) {
      const tagNames = article.tags.map(tagId => {
        const tag = tags.find(t => t.id == tagId)
        return tag ? tag.name : ''
      }).filter(Boolean)
      article.tagNames = tagNames.join(',')
    } else {
      article.tagNames = ''
    }

    // 添加categoryName字段
    if (article.categoryId) {
      const category = categories.find(c => c.id == article.categoryId)
      article.categoryName = category ? category.name : ''
    } else {
      article.categoryName = ''
    }

    article.views = (article.views || 0) + 1
    await writeJsonFile('article', articles)

    res.json({ code: 200, msg: '获取成功', data: article })
  } catch (error) {
    res.json({ code: 500, msg: '获取失败', data: null })
  }
})

router.post('/add', authMiddleware, async (req, res) => {
  try {
    const articles = await readJsonFile('article')
    const newArticle = {
      id: Date.now(),
      ...req.body,
      views: 0,
      createTime: new Date().toISOString(),
      updateTime: new Date().toISOString()
    }
    articles.push(newArticle)
    await writeJsonFile('article', articles)
    res.json({ code: 200, msg: '添加成功', data: newArticle })
  } catch (error) {
    res.json({ code: 500, msg: '添加失败', data: null })
  }
})

router.put('/update/:id', authMiddleware, async (req, res) => {
  try {
    const articles = await readJsonFile('article')
    const index = articles.findIndex(a => a.id == req.params.id)

    if (index === -1) {
      return res.json({ code: 500, msg: '文章不存在', data: null })
    }

    articles[index] = {
      ...articles[index],
      ...req.body,
      updateTime: new Date().toISOString()
    }
    await writeJsonFile('article', articles)
    res.json({ code: 200, msg: '更新成功', data: articles[index] })
  } catch (error) {
    res.json({ code: 500, msg: '更新失败', data: null })
  }
})

router.delete('/delete/:id', authMiddleware, async (req, res) => {
  try {
    const articles = await readJsonFile('article')
    const index = articles.findIndex(a => a.id == req.params.id)

    if (index === -1) {
      return res.json({ code: 500, msg: '文章不存在', data: null })
    }

    articles.splice(index, 1)
    await writeJsonFile('article', articles)
    res.json({ code: 200, msg: '删除成功', data: null })
  } catch (error) {
    res.json({ code: 500, msg: '删除失败', data: null })
  }
})

module.exports = router
