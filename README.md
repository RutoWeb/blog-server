# 博客后端API服务

这是一个基于Node.js + Express的博客后端API服务。

## 功能特性

- 文章管理（增删改查）
- 分类管理
- 标签管理
- 评论管理
- 友情链接管理
- 管理员认证
- 文件上传
- 访问统计

## 本地开发

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 启动生产服务器

```bash
npm start
```

## Render部署指南

### 1. 准备工作

1. 确保你有一个GitHub账号
2. 将代码推送到GitHub仓库

### 2. 在Render上创建Web Service

1. 访问 [Render官网](https://render.com) 并登录
2. 点击 "New +" 按钮，选择 "Web Service"
3. 连接你的GitHub账号并选择对应的仓库
4. 配置服务：
   - **Name**: blog-server (或你喜欢的名称)
   - **Environment**: Node
   - **Region**: Oregon (或离你最近的区域)
   - **Branch**: main (或你的主分支)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

### 3. 设置环境变量

在Render的Environment页面添加以下环境变量：

- `NODE_ENV`: production
- `JWT_SECRET`: 你的JWT密钥（建议使用随机字符串）

### 4. 部署

点击 "Create Web Service" 按钮，Render会自动开始部署。

### 5. 获取API地址

部署完成后，Render会提供一个URL，例如：`https://blog-server-xxxx.onrender.com`

## API端点

### 公开API

- `GET /` - 健康检查
- `GET /api/article/list` - 获取文章列表
- `GET /api/article/detail/:id` - 获取文章详情
- `GET /api/category/list` - 获取分类列表
- `GET /api/tag/list` - 获取标签列表
- `GET /api/link/list` - 获取友情链接列表
- `POST /api/comment/add` - 添加评论

### 管理API（需要认证）

- `POST /api/admin/login` - 管理员登录
- `POST /api/article/add` - 添加文章
- `PUT /api/article/update/:id` - 更新文章
- `DELETE /api/article/delete/:id` - 删除文章
- ... 更多API请查看路由文件

## 注意事项

### 数据持久化

⚠️ **重要提示**: Render免费版不支持持久化存储，每次部署后数据会重置。

如果需要数据持久化，建议：
1. 使用Render的磁盘存储（付费功能）
2. 使用外部数据库（如MongoDB、PostgreSQL）
3. 使用对象存储服务（如AWS S3）

### 文件上传

由于Render的文件系统是临时的，上传的文件会在每次部署后丢失。建议：
1. 使用云存储服务（如AWS S3、阿里云OSS）
2. 使用Render的持久化存储（付费功能）

## 技术栈

- Node.js 18+
- Express 5.x
- JWT认证
- Multer文件上传
- JSON文件存储

## 许可证

ISC
