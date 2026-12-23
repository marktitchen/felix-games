// Splits a word into phonics chunks. Each chunk is {s: sound id, at: [letter positions]}.
const DEF={a:'a',b:'b',c:'k',d:'d',e:'e',f:'f',g:'g',h:'h',i:'i',j:'j',k:'k',l:'l',m:'m',n:'n',o:'o',p:'p',q:'kw',r:'r',s:'s',t:'t',u:'u',v:'v',w:'w',x:'ks',y:'y',z:'z',
 sh:'sh',ch:'ch',th:'th',ng:'ng',wh:'w',ph:'f',ck:'k',qu:'kw',kn:'n',wr:'r',tch:'ch',dge:'j',
 ai:'ai',ay:'ai',ee:'ee',ea:'ee',igh:'igh',ie:'igh',oa:'oa',oe:'oa',oo:'oo',ew:'oo',ue:'oo',ow:'ow',ou:'ow',oi:'oi',oy:'oi',
 ar:'ar',or:'or',aw:'or',au:'or',ore:'or',oor:'or',oar:'or',ur:'ur',ir:'ur',er:'er',air:'air',are:'air',ear:'ear',eer:'ear',
 a_e:'ai',e_e:'ee',i_e:'igh',o_e:'oa',u_e:'oo'};
for(const c of 'bcdfglmnprstz')DEF[c+c]=DEF[c];
const MULTI=Object.keys(DEF).filter(g=>g.length>1&&!g.includes('_')).sort((a,b)=>b.length-a.length);
const LONG={a:'ai',e:'ee',i:'igh',o:'oa',u:'oo'};
const VOICED=new Set('b d g l m n ng r v w z dh ai ee igh oa oo ow oi ar or ur er air ear'.split(' '));
const isV=c=>'aeiou'.includes(c);
function split(w){
  w=w.toLowerCase(); const n=w.length,out=[]; let i=0,end=n,magic=-1;
  if(n>2&&w[n-1]=='e'&&isV(w[n-3])&&!isV(w[n-2])&&!'rwxy'.includes(w[n-2])&&(n<4||!isV(w[n-4]))){magic=n-3;end=n-1}
  while(i<end){
    if(i==magic){out.push({s:DEF[w[i]+'_e'],at:[i,n-1]});i++;continue}
    let g=MULTI.find(g=>w.startsWith(g,i)&&i+g.length<=end&&!(/^(kn|wr)$/.test(g)&&i>0));
    if(!g&&i+1<end&&w[i]==w[i+1]&&!isV(w[i])){out.push({s:DEF[w[i]],at:[i,i+1]});i+=2;continue}
    if(g){out.push({s:DEF[g],at:[...g].map((_,k)=>i+k)});i+=g.length;continue}
    const c=w[i],last=i==n-1,only=![...w].some((x,k)=>k!=i&&isV(x));
    let s=DEF[c];
    if(c=='c'&&/[eiy]/.test(w[i+1]||''))s='s';
    if(c=='n'&&w[i+1]=='k')s='ng';
    if(c=='y'&&i>0)s=last?(only&&!/[aeiou]/.test(w)?'igh':'ee'):'i';
    if(isV(c)&&last&&n>1&&only)s=LONG[c];
    if(c=='s'&&last&&n>2&&VOICED.has(out.at(-1)?.s))s='z';
    if(c=='e'&&last&&n>2&&!only&&out.length&&!isV(w[i-1])){out.at(-1).at.push(i);if(w[i-1]=='g')out.at(-1).s='j';i++;continue}
    out.push({s,at:[i]});i++;
  }
  return out;
}
// "th:dh.e:er" -> explicit chunks for words that don't follow the usual rules; "a_e" is a split digraph
function explicit(spec){
  const out=[];let pos=0,word='',pend=null;
  for(const p of spec.split('.')){
    const [g,s]=p.split(':');
    if(g.includes('_')){const o={s:s||DEF[g],at:[pos]};out.push(o);word+=g[0];pos++;pend=[o,g[2]];continue}
    out.push({s:s||DEF[g],at:[...g].map((_,k)=>pos+k)});word+=g;pos+=g.length;
    if(pend){pend[0].at.push(pos);word+=pend[1];pos++;pend=null}
  }
  return {word,parts:out};
}
if(typeof module!='undefined')module.exports={split,explicit,DEF};
