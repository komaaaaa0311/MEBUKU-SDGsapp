const fs = require('fs'),
  path = require('path'),
  http = require('http'),
  assert = require('assert/strict')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const basePath = '/MEBUKU-SDGsapp/'
const profile = fs.mkdtempSync(path.join(require('os').tmpdir(), 'mebuku-check-'))
const server = http.createServer((req, res) => {
  if (!req.url.startsWith(basePath)) {
    res.writeHead(404)
    return res.end()
  }
  const file = req.url.slice(basePath.length) || 'index.html'
  if (!/^(index\.html|mebuku\.svg|assets\/[\w-]+\.(js|css))$/.test(file)) {
    res.writeHead(404)
    return res.end()
  }
  res.setHeader(
    'Content-Type',
    file.endsWith('svg') ? 'image/svg+xml' : file.endsWith('js')
      ? 'application/javascript'
      : file.endsWith('css')
        ? 'text/css'
        : 'text/html; charset=utf-8',
  )
  // Test-only cloud module. This local server never contacts a real account.
  if (file.startsWith('assets/cloud-'))
    return res.end(`
    let auth,receive;
    export const observe=async fn=>{auth=fn;fn('');return ()=>{}}
    export const accountEmail=()=>'test@example.invalid'
    export const login=async()=>auth('test')
    export const logout=async()=>auth('')
    export function listen(uid,fn){receive=fn;fn(window.testCloud);return ()=>{}}
    export async function update(uid,change,current,backup){
      if(window.failWrite)throw {code:'permission-denied'}
      if(backup)window.testBackup=current
      window.testCloud=change(current)
      receive(window.testCloud,window.testBackup)
      return window.testCloud
    }
  `)
  res.end(fs.readFileSync('dist/' + file))
})
server.listen(0, '127.0.0.1', async () => {
  const child = require('child_process').spawn(
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    [
      '--headless',
      '--disable-background-networking',
      '--no-first-run',
      '--remote-debugging-port=0',
      '--user-data-dir=' + profile,
      'about:blank',
    ],
    { windowsHide: true, stdio: 'ignore' },
  )
  const timeout = setTimeout(() => {
    child.kill()
    process.exit(1)
  }, 45000)
  let dev
  let sock
  try {
    const portfile = path.join(profile, 'DevToolsActivePort')
    for (let i = 0; i < 60 && !fs.existsSync(portfile); i++) await sleep(150)
    const port = fs.readFileSync(portfile, 'utf8').split('\n')[0].trim()
    const tabs = await (await fetch('http://127.0.0.1:' + port + '/json')).json()
    sock = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl)
    await new Promise((r) => (sock.onopen = r))
    const pending = new Map()
    let count = 0
    sock.onmessage = (e) => {
      const d = JSON.parse(e.data)
      pending.get(d.id)?.(d.result)
    }
    const send = (method, params = {}) =>
      new Promise((r) => {
        pending.set(++count, r)
        sock.send(JSON.stringify({ method, params, id: count }))
      })
    const js = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true })
      if (r.exceptionDetails) throw Error(expression + ' ' + r.exceptionDetails.exception.description)
      return r.result.value
    }
    const click = async (sel) => {
      await js('document.querySelector(' + JSON.stringify(sel) + ').click()')
      await sleep(120)
    }
    await send('Page.navigate', {
      url: 'http://127.0.0.1:' + server.address().port + basePath,
    })
    await sleep(1500)
    assert(await js('document.title.startsWith("めぶく")'))
    assert(await js('document.querySelector(".logo img").naturalWidth > 0'))
    assert(await js('document.querySelector("link[rel=icon]").href === document.querySelector(".logo img").src'))
    console.log('Mebuku title, logo and favicon passed')
    await js(
      "window.confirm=()=>true;localStorage.setItem('earth-renew-kids-v2',JSON.stringify({trees:1,points:700,attempts:71,correct:70,mastered:['kid-1'],wrong:['kid-2']}))",
    )
    await send('Page.reload')
    await sleep(1200)
    await js('window.confirm=()=>true')
    await click('.guide button')
    assert(await js('!!document.querySelector(".guide-open")'))
    await click('.guide-open')
    await click('.review')
    assert(await js('document.body.innerText.includes("間違えた問題")'))
    const q = require('./src/_data/questions.ts').questions[1]
    assert.equal(await js('document.querySelector(".quiz-card h2").textContent'), q.prompt)
    await js(
      '[...document.querySelectorAll(".choice")].find(b=>b.children[1].textContent===' +
        JSON.stringify(q.options[0]) +
        ').click()',
    )
    await sleep(160)
    assert(await js('document.body.innerText.includes("復習完了")'))
    await click('.next')
    console.log('review passed')
    for (const width of [320, 390, 768, 1024, 1440]) {
      await send('Emulation.setDeviceMetricsOverride', {
        width,
        height: 800,
        deviceScaleFactor: 1,
        mobile: false,
      })
      for (let i = 1; i <= 3; i++) {
        await click('nav button:nth-child(' + i + ')')
        const w = await js('document.documentElement.scrollWidth')
        assert(w <= width, 'overflow page ' + i)
        assert(await js('document.querySelector("main").innerText.length>20'))
      }
      await click('nav button')
      await click('.primary')
      await click('.choice')
      assert(await js('!!document.querySelector(".feedback")'))
      console.log(width, 'quiz width', await js('document.documentElement.scrollWidth'))
    }
    await click('nav button:nth-child(2)')
    await click('.field button:nth-child(2)')
    await click('.field button:nth-child(2)')
    await click('.field button:nth-child(3)')
    const data = () => js("JSON.parse(localStorage.getItem('earth-renew-kids-v2'))")
    assert.equal((await data()).plots[2], 0)
    await click('nav button:nth-child(3)')
    await click('details:last-of-type summary')
    await click('.danger')
    assert.equal((await data()).points, 0)
    await js(
      '[...document.querySelectorAll("button")].find(b=>b.innerText.includes("この記録を復元")).click()',
    )
    await sleep(180)
    assert.equal((await data()).plots[2], 0)
    console.log('restore passed')
    const guest = await data()
    await js(
      'window.testCloud=' +
        JSON.stringify({ ...guest, points: 100, mastered: ['kid-100'], saved: 0 }) +
        ';window.failWrite=true',
    )
    await click('nav button:nth-child(3)')
    assert(await js('document.querySelector(".account-info").innerText.includes("先生")'))
    assert.equal(await js('document.querySelector(".account-info input").checked'), false)
    await click('.actions button')
    await click('.merge')
    assert(await js('document.querySelector("[role=alert]").textContent.includes("拒否")'))
    assert.deepEqual(await data(), guest)
    await js('window.failWrite=false')
    await click('.merge')
    assert.equal(await js('window.testCloud.points'), guest.points)
    assert.equal(await js('window.testBackup.points'), 100)
    assert(
      await js(
        'window.testCloud.mastered.includes("kid-1") && window.testCloud.mastered.includes("kid-100")',
      ),
    )
    assert(await js('document.querySelector(".notice").textContent.includes("記録をまとめたよ")'))
    assert.deepEqual(await data(), guest)
    console.log('mock login, rejection, retry and merge passed')
    if (process.argv.includes('--dev')) {
      const { createServer } = await import('vite')
      dev = await createServer({ server: { host: '127.0.0.1', port: 0, strictPort: false } })
      await dev.listen()
      const base = 'http://127.0.0.1:' + dev.httpServer.address().port + dev.config.base
      const capture = async (name) => {
        if (process.argv.includes('--screenshots'))
          fs.writeFileSync(
            path.join(profile, name + '.png'),
            Buffer.from((await send('Page.captureScreenshot')).data, 'base64'),
          )
      }
      if (process.argv.includes('--screenshots')) console.log(profile)
      for (const [code, pt] of Object.entries({
        MAX: 1150,
        TOWN: 140,
        RIVER: 340,
        FOREST: 590,
        MOUNTAIN: 840,
        OCEAN: 1140,
      })) {
        await send('Emulation.setDeviceMetricsOverride', {
          width: code === 'TOWN' ? 390 : 1100,
          height: 824,
          deviceScaleFactor: 1,
          mobile: false,
        })
        await send('Page.navigate', { url: base + '?test=' + code })
        await sleep(350)
        for (
          let n = 0;
          n < 40 && !(await js('document.querySelector("header")?.innerText.includes("' + pt + ' PT")'));
          n++
        )
          await sleep(100)
        assert(await js('document.querySelector("header").innerText.includes("' + pt + ' PT")'))
        assert.equal(await js('document.querySelectorAll("nav button").length'), 2)
        await js("localStorage.setItem('earth-renew-kids-v2','original')")
        await click('nav button:nth-child(2)')
        assert.equal(await js('document.querySelectorAll(".shop button").length'), 4)
        await click('.field button')
        assert(await js('document.querySelector("header").innerText.includes("9989")'))
        if (code === 'TOWN' || code === 'MAX') {
          await click('.shop button:nth-child(3)')
          await click('.field button:nth-child(3)')
          await sleep(500)
          await capture('forest-' + code)
        }
        await click('nav button')
        await click('.primary')
        const prompt = await js('document.querySelector(".quiz-card h2").textContent')
        const question = require('./src/_data/questions.ts').questions.find((q) => q.prompt === prompt)
        await js(
          '[...document.querySelectorAll(".choice")].find(b=>b.children[1].textContent===' +
            JSON.stringify(question.options[question.answer]) +
            ').click()',
        )
        await sleep(150)
        if (code !== 'MAX') {
          assert(await js('document.querySelector(".prize").textContent.includes("+55")'))
          if (code === 'TOWN') {
            await sleep(2600)
            await capture('town')
            assert(
              await js(
                'document.querySelector(".result svg").getAttribute("aria-label").includes("100%")',
              ),
            )
          }
          assert(await js('document.documentElement.scrollWidth<=innerWidth'))
          await click('.result-actions .primary')
          assert(
            await js(
              code === 'OCEAN'
                ? 'document.querySelectorAll(".field button").length===6'
                : '!!document.querySelector(".quiz-card")',
            ),
          )
        } else assert(await js('!!document.querySelector(".feedback")'))
        assert.equal(await js("localStorage.getItem('earth-renew-kids-v2')"), 'original')
      }
      console.log('all six local codes and storage isolation passed')
    }
  } catch (e) {
    console.error(e)
    process.exitCode = 1
  } finally {
    clearTimeout(timeout)
    sock?.close()
    child.kill()
    server.close()
    await dev?.close()
  }
})
