# 莓塔 Mêta Workspace v0.2

这是一个可部署到 Vercel / Netlify 的 React 网页 App 原型。

## 本地运行
```bash
npm install
npm run dev
```

## 部署到 Vercel
1. 登录 https://vercel.com
2. New Project
3. Import 这个项目
4. Framework 选择 Vite
5. Build Command: npm run build
6. Output Directory: dist
7. Deploy

## 注意
当前版本使用浏览器 localStorage 保存数据：
- 同一个浏览器会保留数据
- 换设备/清缓存会丢
- 还没有账号登录、云端数据库、AI API
