import { fileURLToPath, URL } from 'node:url'
import { readFileSync, readdir, writeFile, unlink } from 'fs'
import { resolve, join } from 'path'
import { promisify } from 'util'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const readdirAsync = promisify(readdir)
const writeFileAsync = promisify(writeFile)
const unlinkAsync = promisify(unlink)

// https://vitejs.dev/config/
export default defineConfig({
  publicDir: 'public',
  build: {
    rollupOptions: {
      output: {
        // 确保静态资源被正确处理
        assetFileNames: 'assets/[name].[hash].[ext]'
      }
    }
  },
  plugins: [
    // 添加构建后复制 words 目录的插件
    {
      name: 'copy-words',
      writeBundle() {
        const fs = require('fs');
        const path = require('path');
        
        const sourceDir = path.resolve(__dirname, 'public/words');
        const targetDir = path.resolve(__dirname, 'dist/words');
        
        if (fs.existsSync(sourceDir)) {
          if (fs.existsSync(targetDir)) {
            fs.rmSync(targetDir, { recursive: true, force: true });
          }
          fs.cpSync(sourceDir, targetDir, { recursive: true });
          console.log('✅ words 目录已复制到 dist/');
        }
      }
    },
    vue(),
    // 自定义插件处理 /admin 路由和管理员API
    {
      name: 'admin-route',
      configureServer(server) {
        // 处理 /admin 路由
        server.middlewares.use('/admin', (req, res, next) => {
          try {
            const adminHtmlPath = resolve(__dirname, 'admin.html')
            const adminHtml = readFileSync(adminHtmlPath, 'utf-8')
            res.setHeader('Content-Type', 'text/html')
            res.end(adminHtml)
          } catch (error) {
            next()
          }
        })

        // 处理管理员API
        server.middlewares.use('/api/admin/files', async (req, res) => {
          try {
            const wordsDir = resolve(__dirname, 'public/words')
            const files = await readdirAsync(wordsDir)
            const jsonFiles = files.filter(file => file.endsWith('.json'))
            
            // 为每个文件获取详细信息
            const fileDetails = await Promise.all(jsonFiles.map(async (filename) => {
              try {
                const filePath = join(wordsDir, filename)
                const stats = await import('fs').then(fs => fs.promises.stat(filePath))
                const content = await import('fs').then(fs => fs.promises.readFile(filePath, 'utf-8'))
                const jsonData = JSON.parse(content)
                
                return {
                  filename: filename,
                  size: stats.size,
                  wordCount: Array.isArray(jsonData) ? jsonData.length : 0,
                  lastModified: stats.mtime.toISOString()
                }
              } catch (error) {
                return {
                  filename: filename,
                  size: 0,
                  wordCount: 0,
                  lastModified: new Date().toISOString()
                }
              }
            }))
            
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(fileDetails))
          } catch (error) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: '读取文件列表失败' }))
          }
        })

        server.middlewares.use('/api/admin/upload', async (req, res) => {
          if (req.method !== 'POST') {
            res.statusCode = 405
            res.end(JSON.stringify({ error: '方法不允许' }))
            return
          }

          try {
            let body = ''
            req.on('data', chunk => {
              body += chunk.toString()
            })
            
            req.on('end', async () => {
              try {
                const { filename, content } = JSON.parse(body)
                const wordsDir = resolve(__dirname, 'public/words')
                const filePath = join(wordsDir, filename)
                
                await writeFileAsync(filePath, JSON.stringify(content, null, 2))
                
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ message: '文件上传成功' }))
              } catch (error) {
                res.statusCode = 500
                res.end(JSON.stringify({ error: '文件保存失败: ' + error.message }))
              }
            })
          } catch (error) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: '文件上传失败' }))
          }
        })

        // 处理文件更新API
        server.middlewares.use('/api/admin/update', async (req, res) => {
          if (req.method !== 'POST') {
            res.statusCode = 405
            res.end(JSON.stringify({ error: '方法不允许' }))
            return
          }

          try {
            let body = ''
            req.on('data', chunk => {
              body += chunk.toString()
            })
            
            req.on('end', async () => {
              try {
                const { filename, content } = JSON.parse(body)
                
                if (!filename || !content) {
                  res.statusCode = 400
                  res.end(JSON.stringify({ error: '缺少文件名或内容' }))
                  return
                }
                
                // 验证JSON结构
                if (!Array.isArray(content)) {
                  res.statusCode = 400
                  res.end(JSON.stringify({ error: '内容必须是单词数组' }))
                  return
                }
                
                // 验证每个单词对象的结构
                for (const word of content) {
                  if (!word.word || !word.meaning) {
                    res.statusCode = 400
                    res.end(JSON.stringify({ error: '每个单词对象必须包含word和meaning字段' }))
                    return
                  }
                }
                
                const wordsDir = resolve(__dirname, 'public/words')
                const filePath = join(wordsDir, filename)
                
                await writeFileAsync(filePath, JSON.stringify(content, null, 2))
                
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ 
                  success: true, 
                  message: `文件 ${filename} 更新成功`,
                  wordCount: content.length
                }))
              } catch (error) {
                res.statusCode = 500
                res.end(JSON.stringify({ error: '文件更新失败: ' + error.message }))
              }
            })
          } catch (error) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: '文件更新失败' }))
          }
        })

        // 处理获取文件内容API
        server.middlewares.use('/api/admin/file', async (req, res) => {
          if (req.method !== 'GET') {
            res.statusCode = 405
            res.end(JSON.stringify({ error: '方法不允许' }))
            return
          }

          try {
            const url = new URL(req.url, `http://${req.headers.host}`)
            const filename = url.pathname.split('/').pop()
            
            if (!filename || !filename.endsWith('.json')) {
              res.statusCode = 400
              res.end(JSON.stringify({ error: '无效的文件名' }))
              return
            }
            
            const wordsDir = resolve(__dirname, 'public/words')
            const filePath = join(wordsDir, filename)
            
            const content = await readFileAsync(filePath, 'utf-8')
            const jsonData = JSON.parse(content)
            
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(jsonData))
          } catch (error) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: '读取文件失败: ' + error.message }))
          }
        })
      }
    }
  ],
  server: {
    host: "0.0.0.0",
    port: "3000",
    allowedHosts: true,
    proxy: {
      '/api/admin': {
        target: 'https://lmcdwdrlrcvu.sealoshzh.site',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/admin/, '/api/admin')
      },
      '/api': {
        target: 'https://lmcdwdrlrcvu.sealoshzh.site',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      }
    }
  },
  preview: {
    host: "0.0.0.0",
    port: 3000,
    proxy: {
      '/api': {
        target: 'https://lmcdwdrlrcvu.sealoshzh.site',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      },
      '/api/admin': {
        target: 'http://0.0.0.0:3000',
        changeOrigin: true,
        secure: false
      }
    }
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
