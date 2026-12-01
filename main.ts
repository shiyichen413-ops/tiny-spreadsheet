import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const E=x=>({e:x}),e=v=>v&&typeof v.e=='string',f=x=>isFinite(x)?x:E(H);
const Q='#VALUE!',W='#DIV/0!',R='#REF!',Y='#NAME?',G='#N/A',H='#NUM!';
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function P(s){const t=[];let m;TOK.lastIndex=0;
while(m=TOK.exec(s)){if(m[1])t.push(['lit',+m[1]]);else if(m[2])t.push(['lit',m[2].slice(1,-1).replaceAll('""','"')]);else if(m[3]){const[p,q]=m[3].replaceAll('$','').split(':'),u=rc(p);if(!q)t.push(['ref',u[0],u[1]]);else{const v=rc(q);t.push(['rng',Math.min(u[0],v[0]),Math.min(u[1],v[1]),Math.max(u[0],v[0]),Math.max(u[1],v[1])]);}}else if(m[4])t.push(['w',m[4].toUpperCase()]);else t.push(['op',m[5]]);}
let i=0,R=[];const o=v=>t[i]&&t[i][0]=='op'&&t[i][1]==v;
const ex=p=>{let x=t[i++];if(x[0]=='ref'||x[0]=='rng')R.push(x);
if(x[0]=='w'&&o('(')){i++;const g=[];if(!o(')')){g.push(ex(0));while(o(',')){i++;g.push(ex(0));}}i++;x=['fn',x[1],g];}
else if(x[0]=='op'&&'-+'.includes(x[1]))x=['neg',x[1],ex(6)];
else if(x[0]=='op'){x=ex(0);i++;}
else if(x[0]=='w')x=x[1]=='TRUE'?['lit',true]:x[1]=='FALSE'?['lit',false]:['name',x[1]];
for(;;){if(o('%')){i++;x=['pct',x];continue;}const y=t[i],b=y?(y[1].length>1?1:([1,2,1,1,3,3,4,4,5]['=&<>+-*/^'.indexOf(y[1])]??-1)):-1;if(b<p)break;i++;x=['bin',y[1],x,ex(b+1)];}
return x;};
return Object.assign(ex(0),{rs:R});}
const rc=z=>[z.charCodeAt(0)-64,+z.slice(1)];
const NR=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(%?)\s*$/i;
const N=v=>{if(typeof v!='string'){if(typeof v=='number')return v;if(v==null)return 0;if(e(v))return v;return v?1:0;}const[,a,b]=NR.exec(v)||[];return a?b?+a/100:+a:E(Q);};
const S=v=>{if(typeof v=='string')return v;if(v==null)return '';if(e(v))return v;return typeof v=='boolean'?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15)||0);};
const V=v=>{if(typeof v=='boolean'||e(v))return v;if(v==null)return false;if(typeof v=='number')return v!=0;return/^(true|false)$/i.test(v)?/^t/i.test(v):E(Q);};
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const od=(x,y)=>{if(x==null||y==null){if(x==null&&y==null)return 0;const z=[0,'',false][rk(x??y)];if(x==null)x=z;else y=z;}const a=rk(x),b=rk(y);if(a!=b)return a<b?-1:1;if(a==1){x=x.toLowerCase();y=y.toLowerCase();return x<y?-1:x>y?1:0;}return x<y?-1:x>y?1:0;};
function wb(tx){const m={},or=[],fm=[];
for(const ln of tx.split('\n')){if(!ln)continue;const[a,s]=ln.split('\t'),c=a.charCodeAt(0)-64,r=+a.slice(1),x={c,r};if(s[0]=='='){x.ast=P(s.slice(1));or.push([c,r,a]);fm.push(x);}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;m[r*32+c]=x;}
for(const f of fm){const s=new Set();for(const n of f.ast.rs){if(n[0]=='ref'){const g=m[n[2]*32+n[1]];if(g&&g.ast)s.add(g);}else for(const g of fm)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])s.add(g);}f.dp=s;}
for(const f of fm){const sn=new Set(),st=[...f.dp];while(st.length){const g=st.pop();if(g==f){f.ci=1;break;}if(!sn.has(g)){sn.add(g);st.push(...g.dp);}}}
const g=(c,r)=>{const x=m[r*32+c];if(!x)return null;if(!x.ast)return x.v;if(x.ci)return E('#CIRC!');if(x.v==undefined)x.v=ev(x.ast)??0;return x.v;};
const q=n=>n[0]=='rng'?n:n[0]=='ref'?['rng',n[1],n[2],n[1],n[2]]:0;
const cs=z=>{const o=[];for(let r=z[2];r<=z[4];r++)for(let c=z[1];c<=z[3];c++)o.push(g(c,r));return o;};
const it=(a,k)=>{for(const x of a){const z=q(x);if(z)for(const v of cs(z))k(v,1);else k(ev(x),0);}};
const ns=a=>{const o=[];let b=0;it(a,(v,r)=>{if(b)return;if(e(v))b=v;else if(r)typeof v=='number'&&o.push(v);else{const n=N(v);e(n)?b=n:o.push(n);}});return b||o;};
const lk=(v,ls,t)=>{let f=-1;for(let k=0;k<ls.length;k++){const x=ls[k];if(x==null||e(x)||rk(x)!=rk(v))continue;const o=od(x,v);if(!t){if(!o)return k;}else if(t==1?o<=0:o>=0)f=k;else break;}return f;};
const w=v=>e(v)?v:Math.trunc(v),ct=(a,l,h)=>a.length>=l&&a.length<=h;
const sd=(a,l)=>{if(!ct(a,1,2))return E(Q);const t=S(ev(a[0]));if(e(t))return t;const n=a.length==2?w(N(ev(a[1]))):1;if(e(n))return n;if(n<0)return E(Q);return l?t.slice(0,n):n==0?'':t.slice(-n);};
const pt=(a,k)=>{if(!ct(a,1,1))return E(Q);let n=N(ev(a[0]));if(e(n))return n;n=Math.floor(n);return n<61||n>2958465?E(H):new Date((n-25569)*864e5).toJSON().slice(0,10).split('-').map(Number)[k];};
const F={
SUM:a=>{const x=ns(a);return e(x)?x:f(x.reduce((a,b)=>a+b,0));},
AVERAGE:a=>{const x=ns(a);if(e(x))return x;if(!x.length)return E(W);return f(x.reduce((a,b)=>a+b,0)/x.length);},
MIN:a=>{const x=ns(a);return e(x)?x:x.length?Math.min(...x):0;},
MAX:a=>{const x=ns(a);return e(x)?x:x.length?Math.max(...x):0;},
COUNT:a=>{let n=0;it(a,(v,r)=>{if(typeof v=='number')n++;else if(!r&&(typeof v=='boolean'||(typeof v=='string'&&!e(N(v)))))n++;});return n;},
IF:a=>{if(!ct(a,2,3))return E(Q);const c=V(ev(a[0]));if(e(c))return c;return c?ev(a[1]):a.length==3?ev(a[2]):false;},
VLOOKUP:a=>{if(!ct(a,3,4))return E(Q);const v=ev(a[0]);if(e(v))return v;if(v==null)return E(G);const z=q(a[1]);if(!z)return E(Q);const col=w(N(ev(a[2])));if(e(col))return col;const ap=a.length==4?V(ev(a[3])):true;if(e(ap))return ap;if(col<1)return E(Q);if(col>z[3]-z[1]+1)return E(R);const k=lk(v,cs([0,z[1],z[2],z[1],z[4]]),ap?1:0);return k<0?E(G):g(z[1]+col-1,z[2]+k);},
INDEX:a=>{if(!ct(a,2,3))return E(Q);const z=q(a[0]);if(!z)return E(Q);let row=w(N(ev(a[1])));if(e(row))return row;let col=1;if(a.length==3){col=w(N(ev(a[2])));if(e(col))return col;}else if(z[2]==z[4]&&z[3]>z[1]){col=row;row=1;}return row<1||col<1?E(Q):row>z[4]-z[2]+1||col>z[3]-z[1]+1?E(R):g(z[1]+col-1,z[2]+row-1);},
MATCH:a=>{if(!ct(a,2,3))return E(Q);const v=ev(a[0]);if(e(v))return v;if(v==null)return E(G);const z=q(a[1]);if(!z)return E(Q);let t=1;if(a.length==3){t=w(N(ev(a[2])));if(e(t))return t;t=Math.sign(t);}if(z[2]!=z[4]&&z[1]!=z[3])return E(G);const k=lk(v,cs(z),t);return k<0?E(G):k+1;},
CONCAT:a=>{let s='',b=0;it(a,v=>{if(b)return;const t=S(v);if(e(t))b=t;else s+=t;});return b||s;},
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:a=>{if(!ct(a,1,1))return E(Q);const t=S(ev(a[0]));return e(t)?t:t.length;},
DATE:a=>{if(!ct(a,3,3))return E(Q);const p=a.map(x=>w(N(ev(x))));if(p.some(e))return p.find(e);const[y,m,dy]=p;if(y<1900||y>9999)return E(H);const s=Date.UTC(y,m-1,dy)/864e5+25569;return s!=s||s<61||s>2958465?E(H):s;},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2)};
function bn(op,a,b){if(op=='&'){const s=S(a);if(e(s))return s;const t=S(b);return e(t)?t:s+t;}if('+-*/^'.includes(op)){const x=N(a);if(e(x))return x;const y=N(b);if(e(y))return y;if(op!='/'&&op!='^')return f(op=='+'?x+y:op=='-'?x-y:x*y);if(op=='/')return y==0?E(W):f(x/y);if(x==0&&y==0)return E(H);if(x==0&&y<0)return E(W);const p=x**y;return p!=p?E(H):f(p);}if(e(a))return a;if(e(b))return b;const o=od(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];}
function ev(n){const k=n[0];if(k=='lit')return n[1];if(k=='ref')return g(n[1],n[2]);if(k=='rng')return E(Q);if(k=='name')return E(Y);if(k=='neg'){const v=ev(n[2]);if(n[1]=='+')return v;const x=N(v);return e(x)?x:-x||0;}if(k=='pct'){const x=N(ev(n[1]));return e(x)?x:x/100;}if(k=='fn')return Object.hasOwn(F,n[1])?F[n[1]](n[2]):E(Y);return bn(n[1],ev(n[2]),ev(n[3]));}
const y=v=>e(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):''+(v||0);
return or.map(z=>z[2]+'\t'+y(g(z[0],z[1]))+'\n').join('');}
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
