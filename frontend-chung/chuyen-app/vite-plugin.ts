/** Plugin Vite: nhúng hai script vào index.html. `canhTai` đứng ngay sau <meta charset>, trước mọi thẻ tải file, để bắt
 *  được lỗi của chính các thẻ đó. `truocKhiTai` đứng đầu <body>.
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
  let ma: Promise<[string, string]> | null = null
  const dung = async (ten: 'canhTai' | 'truocKhiTai') => {
    const esbuild = createRequire(join(process.cwd(), 'package.json'))('esbuild') as Esbuild
    const kq = await esbuild.build({
      stdin: {contents: `import {${ten}} from './${ten}';${ten}(${JSON.stringify(app)})`, resolveDir: THU_MUC, loader: 'ts'},
      bundle: true, format: 'iife', minify: true, write: false, target: 'es2020',
    })
    return (kq.outputFiles[0]?.text ?? '').replace(/<\/script/gi, '<\\/script')
  }
  return {
    name: 'chuyen-app-html',
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        ma ??= Promise.all([dung('canhTai'), dung('truocKhiTai')]).catch((e: unknown) => { ma = null; throw e })
        const [canh, truoc] = await ma
        const sauThe = (s: string, the: RegExp, js: string) => s.replace(the, m => `${m}<script>${js}</script>`)
        const charset = /<meta charset[^>]*>/i
        return sauThe(sauThe(html, /<body[^>]*>/i, truoc), charset.test(html) ? charset : /<head[^>]*>/i, canh)
      },
    },
  }
}
