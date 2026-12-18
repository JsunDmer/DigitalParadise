import {build} from 'esbuild'
import {readFile, writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const lines=JSON.parse(await readFile('voice/lines.json','utf8'))
const clips={}
for(const [id,text] of Object.entries(lines)){
  const data=await readFile('voice/'+id+'.mp3')
  if(!data.length || clips[text]) throw new Error('小岛配音为空或台词重复 '+id)
  clips[text]=data.toString('base64')
}
const {outputFiles}=await build({
  define:{ISLAND_CLIPS:JSON.stringify(clips)},
  entryPoints:['game.js'],bundle:true,minify:true,write:false,target:['chrome90','safari15'],format:'iife'
})
const styles=await readFile('expedition.css','utf8')
const html=(await readFile('shell.html','utf8')).replace('</style>',()=>styles+'</style>')
const notice=await readFile('node_modules/three/LICENSE','utf8')
// One self-contained file for both file:// previews and the mobile app.
// 规范 Three.js 多行着色器的缩进与行尾空白，避免生成文件干扰差异检查。
const script=outputFiles[0].text.replace(/^[ ]+(?=\t)|[ \t]+$/gm, '')
const page=html.replace('<!-- bundle -->',()=>'<\x21-- '+notice+' -->\n<script>'+script+'</script>')
await writeFile('../assets/rainbow-island.html',page)
