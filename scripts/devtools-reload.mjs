// 重建小程序包后，让微信开发者工具丢弃旧编译结果并重新编译。
// 起因：编译热重载（compileHotReLoad）在连续重建 dist 时会把新旧两版模板和数据拼在一起，
// 表现为菜卡空白、按钮上出现 false、文字跑到按钮外面。清缓存 + 关工程重开可以彻底复位。
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const skipBuild = process.argv.includes('--no-build')
const CLI_CANDIDATES = [
  process.env.WECHAT_DEVTOOLS_CLI,
  'D:/Program Files/微信web开发者工具/cli.bat',
  'C:/Program Files (x86)/Tencent/微信web开发者工具/cli.bat',
  'C:/Program Files/Tencent/微信web开发者工具/cli.bat'
].filter(Boolean)

const cli = CLI_CANDIDATES.find(p => existsSync(p))
if (!cli) {
  console.error('找不到微信开发者工具的 cli.bat。请把环境变量 WECHAT_DEVTOOLS_CLI 设为它的完整路径。')
  process.exit(1)
}

// 必须在工具的安装目录里用相对名字调用：cmd.exe 处理不了命令串里的中文路径。
// 工程路径作为独立参数传入，Node 走 UTF-16 交给进程，不受控制台代码页影响。
const cliDir = dirname(cli)
const devtools = args => execFileSync('cli.bat', [...args, '--lang', 'en'], {cwd: cliDir, shell: true, encoding: 'utf8', timeout: 180000, stdio: ['ignore', 'pipe', 'pipe']})

function step(label, action, {required = true} = {}) {
  process.stdout.write(`${label} ... `)
  try {
    action()
    console.log('ok')
    return true
  } catch (error) {
    const text = `${error.stdout || ''}${error.stderr || ''}${error.message || ''}`
    console.log('失败')
    if (/service port/i.test(text)) console.error('  工具的服务端口是关的：开发者工具 → 设置 → 安全设置 → 打开「服务端口」。')
    else if (/not login|need login|unauthorized/i.test(text)) console.error('  工具未登录：先扫码登录微信开发者工具。')
    else console.error(`  ${text.split('\n').map(v => v.trim()).filter(Boolean).slice(-2).join(' ')}`)
    if (required) process.exit(1)
    return false
  }
}

if (!skipBuild) step('重建小程序包', () => execFileSync('npm run build:mp-weixin', {cwd: root, shell: true, encoding: 'utf8', timeout: 300000, stdio: ['ignore', 'pipe', 'pipe']}))
step('检查工具状态', () => devtools(['islogin']))
step('清除编译缓存', () => devtools(['cache', '--clean', 'compile', '--project', root]))
step('关闭工程', () => devtools(['close', '--project', root]), {required: false})
step('重新打开工程', () => devtools(['open', '--project', root]))
console.log('完成：工具已用最新构建重新编译。')
