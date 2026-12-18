/** Plugin Vite: nhúng script trước khi tải (truocKhiTai) vào đầu <body> của index.html.
 *  Không import gói npm nào (kể cả kiểu): ba app type-check file này từ thư mục của chúng. esbuild lấy từ app đang
 *  build (có sẵn qua vite) bằng createRequire theo process.cwd(). */
import {createRequire} from 'node:module'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

type AppId = 'planner' | 'flowdeck' | 'autozalo'
interface Esbuild {
  build(o: {stdin: {contents: string; resolveDir: string; loader: 'ts'}; bundle: true; format: 'iife'; minify: true;
    write: false; target: string}): Promise<{outputFiles: {text: string}[]}>
}

const THU_MUC = dirname(fileURLToPath(import.meta.url))

export function chuyenAppHtml(app: AppId): {name: string; transformIndexHtml: {order: 'pre'; handler(html: string): Promise<string>}} {
  let ma: Promise<string> | null = null
  const dung = async () => {
    const esbuild = createRequire(join(process.cwd(), 'package.json'))('esbuild') as Esbuild
    const kq = await esbuild.build({
      stdin: {contents: `import {truocKhiTai} from './truocKhiTai';truocKhiTai(${JSON.stringify(app)})`, resolveDir: THU_MUC, loader: 'ts'},
      bundle: true, format: 'iife', minify: true, write: false, target: 'es2020',
    })
    return (kq.outputFiles[0]?.text ?? '').replace(/<\/script/gi, '<\\/script')
  }
  return {
    name: 'chuyen-app-html',
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        ma ??= dung().catch((e: unknown) => { ma = null; throw e })
        const js = await ma
        return html.replace(/<body([^>]*)>/i, m => `${m}<script>${js}</script>`)
      },
    },
  }
}
