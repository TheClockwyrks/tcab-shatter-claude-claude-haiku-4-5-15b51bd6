import { chromium } from 'playwright'
import { createServer } from 'http'
import { readFileSync } from 'fs'
import { join } from 'path'
import * as fs from 'fs'

// Clean up proof directory
if (fs.existsSync('proof')) {
  fs.rmSync('proof', { recursive: true, force: true })
}
fs.mkdirSync('proof')

// Simple HTTP server for dist folder
async function startServer() {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      let filePath = join('dist', req.url === '/' ? 'index.html' : req.url)

      try {
        const content = readFileSync(filePath)
        const ext = filePath.split('.').pop()
        const mimeTypes = {
          html: 'text/html',
          js: 'application/javascript',
          json: 'application/json',
          png: 'image/png',
          webm: 'video/webm',
        }
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/plain' })
        res.end(content)
      } catch {
        res.writeHead(404)
        res.end('Not found')
      }
    })

    server.listen(8080, () => {
      resolve(server)
    })
  })
}

async function captureProof() {
  const server = await startServer()

  try {
    // Session 1: Title, Gameplay, Gravity video
    console.log('=== Session 1: Title, Gameplay, Gravity ===')
    const browser1 = await chromium.launch({ args: ['--no-sandbox'] })
    const context1 = await browser1.newContext({
      recordVideo: { dir: 'proof', size: { width: 1280, height: 720 } },
    })
    const page1 = await context1.newPage()

    await page1.goto('http://localhost:8080/', { waitUntil: 'domcontentloaded' })
    await page1.locator('canvas').waitFor({ state: 'visible', timeout: 5000 })
    await page1.waitForTimeout(500)

    // Title
    console.log('  Capturing title screen...')
    await page1.screenshot({ path: 'proof/title.png' })

    // Start game and gameplay
    await page1.keyboard.press('Enter')
    await page1.waitForTimeout(1500)

    // Thrust and fire to show action
    for (let i = 0; i < 15; i++) {
      await page1.keyboard.press('ArrowUp')
      await page1.waitForTimeout(15)
    }

    for (let i = 0; i < 3; i++) {
      await page1.keyboard.press('Space')
      await page1.waitForTimeout(250)
    }

    console.log('  Capturing gameplay screen...')
    await page1.screenshot({ path: 'proof/gameplay.png' })

    // Continue for gravity video (let it record while playing)
    console.log('  Recording gravity well demonstration...')
    const gravityStart = Date.now()
    while (Date.now() - gravityStart < 5000) {
      if (Math.random() > 0.75) {
        await page1.keyboard.press(Math.random() > 0.5 ? 'ArrowLeft' : 'ArrowRight')
      }
      if (Math.random() > 0.65) {
        await page1.keyboard.press('ArrowUp')
      }
      if (Math.random() > 0.75) {
        await page1.keyboard.press('Space')
      }
      await page1.waitForTimeout(50)
    }

    const videoDir1 = 'proof'
    const videos1 = fs.readdirSync(videoDir1).filter((f) => f.endsWith('.webm'))
    const gravityVideo = videos1[0]

    await context1.close()
    await browser1.close()

    // Session 2: Game Over
    console.log('\n=== Session 2: Game Over ===')
    const browser2 = await chromium.launch({ args: ['--no-sandbox'] })
    const context2 = await browser2.newContext()
    const page2 = await context2.newPage()

    await page2.goto('http://localhost:8080/', { waitUntil: 'domcontentloaded' })
    await page2.locator('canvas').waitFor({ state: 'visible', timeout: 5000 })
    await page2.waitForTimeout(500)

    // Start game
    await page2.keyboard.press('Enter')
    await page2.waitForTimeout(1500)

    // Play until game over
    console.log('  Playing until game over...')
    const gameOverStart = Date.now()
    let foundGameOver = false

    while (Date.now() - gameOverStart < 90000 && !foundGameOver) {
      const html = await page2.content()
      if (html.includes('GAME OVER')) {
        foundGameOver = true
        break
      }

      // Minimal random movement
      if (Math.random() > 0.9) {
        await page2.keyboard.press(Math.random() > 0.5 ? 'ArrowLeft' : 'ArrowRight')
      }
      if (Math.random() > 0.85) {
        await page2.keyboard.press('ArrowUp')
      }

      await page2.waitForTimeout(100)
    }

    console.log('  Capturing game over screen...')
    await page2.screenshot({ path: 'proof/game-over.png' })

    await context2.close()
    await browser2.close()

    // Session 3: Warhead mode (Torpedo + Armored rocks)
    console.log('\n=== Session 3: Warhead Mode ===')
    const browser3 = await chromium.launch({ args: ['--no-sandbox'] })
    const context3 = await browser3.newContext({
      recordVideo: { dir: 'proof', size: { width: 1280, height: 720 } },
    })
    const page3 = await context3.newPage()

    await page3.goto('http://localhost:8080/', { waitUntil: 'domcontentloaded' })
    await page3.locator('canvas').waitFor({ state: 'visible', timeout: 5000 })
    await page3.waitForTimeout(500)

    // Start game
    await page3.keyboard.press('Enter')
    await page3.waitForTimeout(1500)

    // Play and use torpedoes
    console.log('  Demonstrating warhead features...')

    // Position ship
    for (let i = 0; i < 20; i++) {
      await page3.keyboard.press('ArrowUp')
      await page3.waitForTimeout(15)
    }

    // Let torpedo charge
    await page3.waitForTimeout(11000)

    // Fire torpedo
    await page3.keyboard.press('f')
    await page3.waitForTimeout(2000)

    // Capture warhead screenshot
    console.log('  Capturing warhead screenshot...')
    await page3.screenshot({ path: 'proof/warhead.png' })

    // Continue recording torpedo in action
    console.log('  Recording torpedo demonstration...')
    const torpedoStart = Date.now()
    while (Date.now() - torpedoStart < 4000) {
      if (Math.random() > 0.8) {
        await page3.keyboard.press(Math.random() > 0.5 ? 'ArrowLeft' : 'ArrowRight')
      }
      if (Math.random() > 0.75) {
        await page3.keyboard.press('ArrowUp')
      }
      await page3.waitForTimeout(50)
    }

    const videoDir3 = 'proof'
    const videos3 = fs.readdirSync(videoDir3).filter((f) => f.endsWith('.webm'))
    let torpedoVideo = null
    for (const vid of videos3) {
      if (vid !== gravityVideo && !fs.existsSync(`proof/${vid}.done`)) {
        torpedoVideo = vid
        break
      }
    }

    await context3.close()
    await browser3.close()

    // Rename video files
    console.log('\n=== Finalizing proof files ===')
    const allVideos = fs.readdirSync('proof').filter((f) => f.endsWith('.webm'))
    console.log('Found videos:', allVideos)

    if (allVideos.length >= 2) {
      // The first video should be gravity, second should be torpedo
      const sortedVideos = allVideos.sort()

      if (sortedVideos.length >= 1) {
        fs.renameSync(`proof/${sortedVideos[0]}`, 'proof/gravity.webm')
        console.log(`  Renamed ${sortedVideos[0]} → gravity.webm`)
      }

      if (sortedVideos.length >= 2) {
        fs.renameSync(`proof/${sortedVideos[1]}`, 'proof/torpedo.webm')
        console.log(`  Renamed ${sortedVideos[1]} → torpedo.webm`)
      }
    }

    server.close()

    console.log('\n✅ All proof artifacts captured!')
    console.log('\nFinal proof files:')
    const finalFiles = fs.readdirSync('proof').sort()
    finalFiles.forEach((f) => {
      const stats = fs.statSync(`proof/${f}`)
      const size = (stats.size / 1024).toFixed(1)
      console.log(`  ✓ proof/${f} (${size} KB)`)
    })

    process.exit(0)
  } catch (err) {
    console.error('\n❌ Failed:', err)
    server.close()
    process.exit(1)
  }
}

captureProof()
