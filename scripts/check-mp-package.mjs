import {readFile,readdir,stat} from 'node:fs/promises'
import {join,relative} from 'node:path'
const root='dist/build/mp-weixin'
const app=JSON.parse(await readFile(join(root,'app.json'),'utf8'))
if(app.lazyCodeLoading!=='requiredComponents')throw new Error('微信构建未启用组件按需注入')
const assets=[]
async function inspect(dir){
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const path=join(dir,entry.name)
  if(entry.isDirectory())await inspect(path)
  else if(/\.(png|jpe?g|gif|bmp|webp|svg|mp3|wav|ogg|aac|m4a)$/i.test(entry.name))assets.push({path:relative(root,path),size:(await stat(path)).size})
 }
}
await inspect(root)
const oversized=assets.filter(asset=>asset.size>200*1024)
if(oversized.length)throw new Error('包内图片/音频超过200KB：'+JSON.stringify(oversized))
console.log(JSON.stringify({lazyCodeLoading:app.lazyCodeLoading,assetCount:assets.length,maxAssetBytes:Math.max(0,...assets.map(a=>a.size)),oversizedAssets:oversized.length}))
