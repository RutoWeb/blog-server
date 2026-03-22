const jwt = require('jsonwebtoken')

const SECRET_KEY = 'blog-admin-secret-key'

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  
  if (!token) {
    return res.json({ code: 401, msg: '请先登录', data: null })
  }
  
  try {
    const decoded = jwt.verify(token, SECRET_KEY)
    req.admin = decoded
    next()
  } catch (error) {
    return res.json({ code: 401, msg: '登录已过期，请重新登录', data: null })
  }
}

const generateToken = (payload) => {
  return jwt.sign(payload, SECRET_KEY, { expiresIn: '24h' })
}

module.exports = { authMiddleware, generateToken, SECRET_KEY }
