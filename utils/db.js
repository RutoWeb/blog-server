const fs = require('fs').promises
const path = require('path')

const readJsonFile = async (fileName) => {
  try {
    const filePath = path.join(__dirname, `../data/${fileName}.json`)
    const data = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(data || '[]')
  } catch (error) {
    return []
  }
}

const writeJsonFile = async (fileName, data) => {
  try {
    const filePath = path.join(__dirname, `../data/${fileName}.json`)
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
    return true
  } catch (error) {
    return false
  }
}

module.exports = { readJsonFile, writeJsonFile }
