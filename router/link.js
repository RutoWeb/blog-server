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
    cb(null, `link_${Date.now()}${ext}`)
  }
})
const upload = multer({ storage })

router.post('/upload', upload.single('logo'), (req, res) => {
  if (!req.file) {
    return res.json({ code: 500, msg: '上传失败', data: null })
  }
  res.json({ code: 200, msg: '上传成功', data: `/uploads/${req.file.filename}` })
})

router.get('/list', async (req, res) => {
  try {
    const links = await readJsonFile('link')
    res.json({ code: 200, msg: '获取成功', data: links })
  } catch (error) {
    res.json({ code: 500, msg: '获取失败', data: null })
  }
})

router.post('/add', authMiddleware, async (req, res) => {
  try {
    const links = await readJsonFile('link')
    const newLink = {
      id: Date.now(),
      ...req.body,
      createTime: new Date().toISOString()
    }
    links.push(newLink)
    await writeJsonFile('link', links)
    res.json({ code: 200, msg: '添加成功', data: newLink })
  } catch (error) {
    res.json({ code: 500, msg: '添加失败', data: null })
  }
})

router.put('/update/:id', authMiddleware, async (req, res) => {
  try {
    const links = await readJsonFile('link')
    const index = links.findIndex(l => l.id == req.params.id)
    
    if (index === -1) {
      return res.json({ code: 500, msg: '友链不存在', data: null })
    }
    
    links[index] = { ...links[index], ...req.body }
    await writeJsonFile('link', links)
    res.json({ code: 200, msg: '更新成功', data: links[index] })
  } catch (error) {
    res.json({ code: 500, msg: '更新失败', data: null })
  }
})

router.delete('/delete/:id', authMiddleware, async (req, res) => {
  try {
    const links = await readJsonFile('link')
    const index = links.findIndex(l => l.id == req.params.id)
    
    if (index === -1) {
      return res.json({ code: 500, msg: '友链不存在', data: null })
    }
    
    links.splice(index, 1)
    await writeJsonFile('link', links)
    res.json({ code: 200, msg: '删除成功', data: null })
  } catch (error) {
    res.json({ code: 500, msg: '删除失败', data: null })
  }
})

module.exports = router
