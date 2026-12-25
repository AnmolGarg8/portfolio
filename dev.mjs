import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';

const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg',
  '.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.pdf':'application/pdf',
  '.txt':'text/plain; charset=utf-8'};
const port=Number(process.env.PORT||8000);
createServer(async (req,res)=>{
  const file=req.url.split('?')[0].slice(1)||'index.html';
  const type=types[extname(file)];
  if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();
  if(!type||!/^(assets\/)?[a-z0-9_-]+\.[a-z0-9]+$/i.test(file))return res.writeHead(404).end();
  try {
    const bytes=await readFile(new URL('site/'+file,import.meta.url));
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    res.end(req.method==='HEAD'?undefined:bytes);
  }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('Portfolio at http://127.0.0.1:'+port+'/'));
