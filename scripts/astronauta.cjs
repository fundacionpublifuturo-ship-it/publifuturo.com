// Separa el puño del astronauta (astro.webp) en su propia capa para poder moverlo. Uso: node scripts/astronauta.cjs
const s=require('sharp'),D=require('path').join(__dirname,'../src/assets/img/');
const pol=[[215,190],[290,185],[296,290],[318,340],[318,470],[290,528],[200,540],[140,505],[122,440],[118,330],[130,285],[208,262]];
const dentro=(x,y)=>{let c=false;for(let i=0,j=pol.length-1;i<pol.length;j=i++){const[a,b]=pol[i],[d,e]=pol[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
(async()=>{const{data:o,info}=await s(D+'astro.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true}),W=info.width,H=info.height;
const base=Buffer.from(o),puno=Buffer.alloc(o.length);const A=(x,y)=>x<0||y<0||x>=W||y>=H?0:o[(y*W+x)*4+3];

let M=new Uint8Array(W*H);
for(let y=180;y<545;y++)for(let x=115;x<325;x++){if(!dentro(x,y))continue;const i=(y*W+x)*4;if(o[i+3]<8)continue;const l=o[i]*.3+o[i+1]*.59+o[i+2]*.11;if((l<105&&o[i+2]<150)||(x>130&&x<222&&y<332))M[y*W+x]=1}
const crece=(m,r)=>{const q=new Uint8Array(m);for(let y=170;y<560;y++)for(let x=105;x<340;x++){if(m[y*W+x])continue;b:for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(u*u+v*v<=r*r&&m[(y+v)*W+x+u]){q[y*W+x]=1;break b}}return q};
const inv=m=>m.map(v=>1-v);
const mayor=m=>{const vis=new Uint8Array(W*H);let mejor=[];for(let y=180;y<545;y++)for(let x=115;x<325;x++){const k=y*W+x;if(!m[k]||vis[k])continue;const c=[k];vis[k]=1;for(let q=0;q<c.length;q++)for(const d of[1,-1,W,-W]){const n=c[q]+d;if(m[n]&&!vis[n]){vis[n]=1;c.push(n)}}if(c.length>mejor.length)mejor=c}const r=new Uint8Array(W*H);mejor.forEach(k=>r[k]=1);return r};
M=mayor(M);M=inv(crece(inv(crece(M,13)),13)); // cierra huecos (brillos del guante)
const vacio=(x,y,Rs)=>{for(let k=0;k<16;k++)for(const R of Rs){const t=k*Math.PI/8;if(A(Math.round(x+R*Math.cos(t)),Math.round(y+R*Math.sin(t)))<20)return true}return false};
const M3=crece(M,3);
for(let y=170;y<560;y++)for(let x=105;x<340;x++){const k=y*W+x,i=k*4;if(!M3[k]||!o[i+3])continue;const borde=!M[k];if(borde&&!vacio(x,y,[2,4,6]))continue;o.copy(puno,i,i,i+4);if(y<(x>285?318:x<150?340:360)&&vacio(x,y,[6,12,20,30,38,46]))base[i+3]=0}
const op={raw:{width:W,height:H,channels:4}};await s(base,op).webp({quality:88,alphaQuality:95}).toFile(D+'astro-cuerpo.webp');await s(puno,op).webp({quality:88,alphaQuality:95}).toFile(D+'astro-puno.webp');
})();
