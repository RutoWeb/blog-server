const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const app = express()

// 确保必要的目录存在
const uploadsDir = path.join(__dirname, 'uploads')
const dataDir = path.join(__dirname, 'data')

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
  console.log('创建uploads目录成功')
}

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
  console.log('创建data目录成功')
}

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// 健康检查端点
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: '博客API服务运行正常',
    timestamp: new Date().toISOString()
  })
})

const articleRouter = require('./router/article')
const categoryRouter = require('./router/category')
const tagRouter = require('./router/tag')
const commentRouter = require('./router/comment')
const linkRouter = require('./router/link')
const adminRouter = require('./router/admin')
const statRouter = require('./router/stat')

app.use('/api/article', articleRouter)
app.use('/api/category', categoryRouter)
app.use('/api/tag', tagRouter)
app.use('/api/comment', commentRouter)
app.use('/api/link', linkRouter)
app.use('/api/admin', adminRouter)
app.use('/api/stat', statRouter)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`后端服务启动成功：http://localhost:${PORT}`)
})
