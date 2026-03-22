const express = require('express')
const router = express.Router()
const { readJsonFile, writeJsonFile } = require('../utils/db')
const { generateToken, authMiddleware } = require('../middleware/auth')

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    const admins = await readJsonFile('admin')
    const admin = admins.find(a => a.username === username && a.password === password)
    
    if (!admin) {
      return res.json({ code: 500, msg: '用户名或密码错误', data: null })
    }
    
    const token = generateToken({ id: admin.id, username: admin.username })
    res.json({ 
      code: 200, 
      msg: '登录成功', 
      data: { 
        token, 
        userInfo: { 
          id: admin.id, 
          username: admin.username, 
          nickname: admin.nickname, 
          avatar: admin.avatar 
        } 
      } 
    })
  } catch (error) {
    res.json({ code: 500, msg: '登录失败', data: null })
  }
})

router.get('/info', authMiddleware, async (req, res) => {
  try {
    const admins = await readJsonFile('admin')
    const admin = admins.find(a => a.id == req.admin.id)
    
    if (!admin) {
      return res.json({ code: 500, msg: '用户不存在', data: null })
    }
    
    res.json({ 
      code: 200, 
      msg: '获取成功', 
      data: { 
        id: admin.id, 
        username: admin.username, 
        nickname: admin.nickname, 
        avatar: admin.avatar 
      } 
    })
  } catch (error) {
    res.json({ code: 500, msg: '获取失败', data: null })
  }
})

router.put('/update', authMiddleware, async (req, res) => {
  try {
    const admins = await readJsonFile('admin')
    const index = admins.findIndex(a => a.id == req.admin.id)
    
    if (index === -1) {
      return res.json({ code: 500, msg: '用户不存在', data: null })
    }
    
    admins[index] = { ...admins[index], ...req.body }
    await writeJsonFile('admin', admins)
    res.json({ code: 200, msg: '更新成功', data: { id: admins[index].id, username: admins[index].username, nickname: admins[index].nickname, avatar: admins[index].avatar } })
  } catch (error) {
    res.json({ code: 500, msg: '更新失败', data: null })
  }
})

router.put('/password', authMiddleware, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body
    const admins = await readJsonFile('admin')
    const index = admins.findIndex(a => a.id == req.admin.id)
    
    if (index === -1) {
      return res.json({ code: 500, msg: '用户不存在', data: null })
    }
    
    if (admins[index].password !== oldPassword) {
      return res.json({ code: 500, msg: '原密码错误', data: null })
    }
    
    admins[index].password = newPassword
    await writeJsonFile('admin', admins)
    res.json({ code: 200, msg: '密码修改成功', data: null })
  } catch (error) {
    res.json({ code: 500, msg: '密码修改失败', data: null })
  }
})

module.exports = router
