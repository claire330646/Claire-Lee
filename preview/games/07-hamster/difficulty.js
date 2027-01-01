/**
 * Hamster Gourmet v25.11.12 — Every-tap difficulty tuner.
 * Rebuilds a level's bottom queue so that fatal decisions exist across the whole run.
 * Uses only Logic.resolve() for carrying. Deterministic for a given seed.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.HamsterDifficulty = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';
  function L() { return root.HamsterLogic || (typeof require === 'function' ? require('./logic.js') : null); }
  function mulberry(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
  function occ(s){let n=0;for(const x of s.slots) if(x) n++;return n;}
  function cells(g){let n=0;for(let r=0;r<g.length;r++){const row=g[r];for(let c=0;c<row.length;c++) if(row[c]) n++;}return n;}
  function cellsOf(g,col){let n=0;for(let r=0;r<g.length;r++){const row=g[r];for(let c=0;c<row.length;c++) if(row[c]===col) n++;}return n;}
  function probe(lv){return L().fresh({id:lv.id,grid:lv.grid,crates:lv.crates,columns:[[]]},5);}
  function feed(s,c,n){const Lo=L(); s.columns[0].push({c:c,n:n,hidden:false,count:0,countColor:0,link:null}); Lo.place(s,0); Lo.resolve(s);}
  function reach(s,c,cap){ if(cap<=0) return 0; const t=L().cloneState(s); const b=cellsOf(t.grid,c); feed(t,c,cap); return b-cellsOf(t.grid,c); }
  function moves(s){
    const Lo=L(); const out=[]; const seen={};
    for(let c=0;c<s.columns.length;c++){
      if(!Lo.canPlaceColumn(s,c)) continue;
      const lc=Lo.linkedCols(s,c); const tag=lc.length>1?'g'+lc[0]:'c'+c;
      if(seen[tag]) continue; seen[tag]=1; out.push(c);
    }
    return out;
  }
  function step(s,c){ const Lo=L(); if(!Lo.place(s,c).ok) return -1; Lo.resolve(s); if(cells(s.grid)===0) return 1; return Lo.canAnyPlace(s)?0:-1; }
  function randomOut(start,rnd){ const s=L().cloneState(start); for(let k=0;k<1000;k++){ const m=moves(s); if(!m.length) return cells(s.grid)===0; const r=step(s,m[Math.floor(rnd()*m.length)]); if(r===1) return true; if(r<0) return false; } return false; }
  function prefixState(lv,frac){ const s=L().fresh(lv,5); const k=Math.floor(lv.solution.length*frac); for(let i=0;i<k;i++) step(s,lv.solution[i]); return s; }
  function rate(lv,frac,trials,seed){ const st=prefixState(lv,frac); const rnd=mulberry(seed==null?(lv.id*7919+Math.round(frac*100)*31+17):seed); let w=0; for(let t=0;t<trials;t++) if(randomOut(st,rnd)) w++; return w/trials; }
  function worst(lv,T,seedBase){ let m=0; const fs=[0,0.25,0.5]; for(let i=0;i<3;i++){ const r=rate(lv,fs[i],T,seedBase==null?null:seedBase+i); if(r>m) m=r; } return m; }

  function prot(lv,r,c){
    const ks=(lv.keys&&lv.keys.length)?lv.keys:(lv.key?[lv.key]:[]);
    for(const k of ks) if(k.r===r&&k.c===c) return true;
    for(const k of (lv.crates||[])) if(r>=k.r-1&&r<=k.r+k.h&&c>=k.c-1&&c<=k.c+k.w) return true;
    return false;
  }
  function blockedBy(lv,gates){
    const Lo=L(); const s=probe(lv); const colors=Object.keys(Lo.colorCounts(lv.grid)).map(Number);
    let moved=true;
    while(moved){ moved=false; const cc=Lo.colorCounts(s.grid);
      for(const c of colors){ if(gates.indexOf(c)>=0||!cc[c]) continue; const r=reach(s,c,cc[c]); if(r>0){feed(s,c,r);moved=true;} } }
    return s;
  }
  function hostsOf(lv,s,gs){ const N=lv.grid.length,out=[];
    for(let r=1;r<N-1;r++)for(let c=1;c<N-1;c++){ if(gs.indexOf(s.grid[r][c])<0||prot(lv,r,c)||(lv._keep&&lv._keep[r][c])) continue; if(s.grid[r-1][c]&&s.grid[r+1][c]&&s.grid[r][c-1]&&s.grid[r][c+1]) out.push([r,c]); }
    return out; }
  function gateCands(lv, triples){
    const cc=L().colorCounts(lv.grid); const colors=Object.keys(cc).map(Number); const tot=cells(lv.grid); const out=[];
    function add(gs){
      const gm=gs.reduce((a,c)=>a+cc[c],0)/tot; if(gm>0.5||gm<0.05) return;
      const s=blockedBy(lv,gs); const left=L().colorCounts(s.grid);
      const mass=colors.filter(c=>gs.indexOf(c)<0).reduce((a,c)=>a+(left[c]||0),0);
      if(mass>tot*0.4) return;
      const hosts=hostsOf(lv,s,gs).length; const cap=mass+hosts; if(cap<4) return;
      out.push({gs:gs,mass:mass,hosts:hosts,gm:gm,sc:Math.min(cap,tot*0.15)/tot*20-gm*2});
    }
    for(let i=0;i<colors.length;i++)for(let j=i;j<colors.length;j++) add(i===j?[colors[i]]:[colors[i],colors[j]]);
    if(triples) for(let i=0;i<colors.length;i++)for(let j=i+1;j<colors.length;j++)for(let k=j+1;k<colors.length;k++) add([colors[i],colors[j],colors[k]]);
    out.sort((a,b)=>b.sc-a.sc); return out;
  }
  function seedUp(lv0,gs,rnd,wantMass,maxE){
    const grid=lv0.grid.map(r=>r.slice()); const lv=Object.assign({},lv0,{grid:grid});
    const colors=Object.keys(L().colorCounts(grid)).map(Number).filter(c=>gs.indexOf(c)<0);
    let e=0;
    while(e<maxE){
      const s=blockedBy(lv,gs); const left=L().colorCounts(s.grid);
      const mass=colors.reduce((a,c)=>a+(left[c]||0),0); if(mass>=wantMass) break;
      const hs=hostsOf(lv,s,gs); if(!hs.length) break;
      hs.sort((a,b)=>a[0]-b[0]);
      const h=hs[Math.floor(rnd()*Math.min(hs.length,5))];
      const col=colors.slice().sort((a,b)=>(left[a]||0)-(left[b]||0))[0];
      grid[h[0]][h[1]]=col; e++;
    }
    return {lv:lv,e:e};
  }
  // Gate-anchored pressure sequence.
  function buildGate(lv0,rnd,target,opts){
    const Lo=L(); const cands=opts.cands; if(!cands||!cands.length) return null;
    const gs=cands[(opts.gi||0)%Math.min(cands.length,opts.pool||4)].gs;
    const tot=cells(lv0.grid);
    const base=Math.max(3,Math.round(tot/(opts.boxes||24)));
    const minB=Math.max(2,Math.round(base*0.35));
    const sd=seedUp(lv0,gs,rnd,Math.max(minB*8,Math.round(tot*0.08)),opts.maxE!=null?opts.maxE:Math.max(8,Math.round(tot*0.03)));
    const lv=sd.lv;
    const behind=Lo.colorCounts(blockedBy(lv,gs).grid);
    const s=probe(lv); const supply=Object.assign({},Lo.colorCounts(lv.grid));
    const others=Object.keys(supply).map(Number).filter(c=>gs.indexOf(c)<0);
    const B=others.filter(c=>behind[c]>0); if(!B.length) return null;
    const seq=[]; let left=tot;
    const push=(c,n)=>{supply[c]-=n;left-=n;feed(s,c,n);seq.push({c:c,n:n});};
    let guard=0;
    while(left>0&&guard++<300){
      const o=occ(s); const cols=Object.keys(supply).map(Number).filter(c=>supply[c]>0);
      const R={}; for(const c of cols) R[c]=reach(s,c,supply[c]);
      const av=others.filter(c=>supply[c]>0&&R[c]>0);
      const gl=gs.some(g=>supply[g]>0);
      const tgt=opts.dip?dipTarget(target,1-left/tot):target;
      if(o<tgt&&gl){
        const hid=B.filter(c=>supply[c]>0&&R[c]===0);
        const tr=B.filter(c=>supply[c]>R[c]&&R[c]>0&&R[c]<=base*1.2);
        let c=null,n=0;
        if(tr.length&&(!hid.length||rnd()<0.5)){ c=tr[Math.floor(rnd()*tr.length)]; const rem=supply[c]-R[c]; n=R[c]+Math.min(rem,Math.max(1,Math.min(minB,Math.ceil(rem/2)))); }
        else if(hid.length){ hid.sort((a,b)=>supply[b]-supply[a]); c=hid[0]; n=Math.min(supply[c],Math.max(minB,Math.ceil(supply[c]/4))); }
        if(c!=null&&(av.length||o<tgt-1)){ if(supply[c]-n<minB) n=supply[c]; push(c,n); continue; }
        if(c==null&&av.length){ const pre=B.filter(c=>supply[c]>R[c]&&R[c]>0).sort((a,b)=>R[a]-R[b]); if(pre.length){push(pre[0],Math.min(R[pre[0]],base));continue;} }
      }
      if(av.length){
        let best=null;
        for(const c of av){ let n=Math.min(R[c],Math.max(minB,Math.round(base*(0.8+rnd()*0.6)))); if(supply[c]-n<minB&&R[c]>=supply[c]) n=supply[c];
          const t=Lo.cloneState(s); feed(t,c,n); const sc=(opts.dip&&o>tgt?(occ(t)-tgt)*4:(o-occ(t))*4)+rnd(); if(!best||sc<best.sc) best={c:c,n:n,sc:sc}; }
        push(best.c,best.n); continue;
      }
      const gav=gs.filter(g=>supply[g]>0&&R[g]>0);
      if(gav.length){
        let best=null;
        for(const g of gav){ const chunk=o>0?Math.max(minB,Math.round(base*0.5)):base*2; let n=Math.min(R[g],chunk); if(supply[g]-n<minB&&R[g]>=supply[g]) n=supply[g];
          const t=Lo.cloneState(s); feed(t,g,n); const sc=(opts.dip&&o>tgt?(occ(t)-tgt)*4:(o-occ(t))*4)+rnd(); if(!best||sc<best.sc) best={c:g,n:n,sc:sc}; }
        push(best.c,best.n); continue;
      }
      const any=cols.find(c=>R[c]>0); if(any!=null){push(any,R[any]);continue;}
      if(o>=4) return null; push(cols[0],supply[cols[0]]);
    }
    if(left>0||cells(s.grid)!==0) return null;
    return {lv:lv,seq:seq,edits:sd.e};
  }
  // Single-gate variant with lighter seeding.
  function buildSingle(lv0,rnd,target,opts){
    const Lo=L(); const colors=Object.keys(Lo.colorCounts(lv0.grid)).map(Number);
    let best=null;
    for(const g of colors){ const left=Lo.colorCounts(blockedBy(lv0,[g]).grid); const bl=colors.filter(c=>c!==g&&left[c]>0); const sc=bl.length*10+rnd()*3; if(!best||sc>best.sc) best={g:g,sc:sc}; }
    const gate=best.g; const grid=lv0.grid.map(r=>r.slice()); const lv=Object.assign({},lv0,{grid:grid});
    const s0=blockedBy(lv,[gate]); const l0=Lo.colorCounts(s0.grid); const hs=hostsOf(lv,s0,[gate]);
    const have=colors.filter(c=>c!==gate&&l0[c]>0); let edits=0;
    for(const c of colors){ if(c===gate||have.indexOf(c)>=0) continue; if(have.length>=8||!hs.length||edits>=(opts.maxE!=null?opts.maxE:8)) break; const h=hs.splice(Math.floor(rnd()*hs.length),1)[0]; grid[h[0]][h[1]]=c; have.push(c); edits++; }
    const behind=Lo.colorCounts(blockedBy(lv,[gate]).grid);
    const s=probe(lv); const supply=Object.assign({},Lo.colorCounts(grid)); const tot=cells(grid);
    const base=Math.max(3,Math.round(tot/(opts.boxes||26))); const minS=opts.minS||1;
    const seq=[]; let left=tot; const push=(c,n)=>{supply[c]-=n;left-=n;feed(s,c,n);seq.push({c:c,n:n});};
    const oth=colors.filter(c=>c!==gate); const B=oth.filter(c=>behind[c]>0); if(!B.length) return null;
    let guard=0;
    while(left>0&&guard++<300){
      const o=occ(s); const cols=Object.keys(supply).map(Number).filter(c=>supply[c]>0);
      const R={}; for(const c of cols) R[c]=reach(s,c,supply[c]);
      const tgt=opts.dip?dipTarget(target,1-left/tot):target;
      if(o<tgt){
        const cand=B.filter(c=>supply[c]>0&&R[c]===0);
        if(cand.length){ const c=cand[Math.floor(rnd()*cand.length)]; let n=Math.max(minS,Math.min(supply[c],Math.ceil(supply[c]/3))); if(supply[c]-n<minS) n=supply[c]; push(c,Math.min(n,supply[c])); continue; }
        const c2=B.filter(c=>supply[c]>0&&R[c]>0);
        if(c2.length){ const c=c2.sort((a,b)=>R[a]-R[b])[0]; if(R[c]<=base){push(c,Math.min(supply[c],R[c]+1));continue;} push(c,Math.min(R[c],base)); continue; }
      }
      const av=oth.filter(c=>supply[c]>0&&R[c]>0);
      if(av.length){ const c=av[Math.floor(rnd()*av.length)]; let n=Math.min(R[c],Math.max(1,Math.round(base*(0.8+rnd()*0.6)))); if(supply[c]-n<=Math.max(1,minS-1)&&R[c]>=supply[c]) n=supply[c]; push(c,n); continue; }
      if(supply[gate]>0&&R[gate]>0){ push(gate,Math.min(R[gate],Math.max(1,Math.round(base*0.5)))); continue; }
      const any=cols.find(c=>R[c]>0); if(any!=null){push(any,R[any]);continue;}
      if(o>=4) return null; push(cols[0],supply[cols[0]]);
    }
    if(left>0||cells(s.grid)!==0) return null;
    return {lv:lv,seq:seq,edits:edits};
  }
  // Dependency-chain variant (no board edits).
  function buildChain(lv,rnd,target,opts){
    const Lo=L(); const s=probe(lv); const supply=Object.assign({},Lo.colorCounts(lv.grid)); const tot=cells(lv.grid);
    const base=Math.max(2,Math.round(tot/(opts.boxes||30))); const seq=[]; let left=tot; const hist=[];
    while(left>0){
      const o=occ(s); const cols=Object.keys(supply).map(Number).filter(c=>supply[c]>0);
      const parked={}; for(const x of s.slots) if(x) parked[x.c]=1;
      const prev=hist[Math.max(0,hist.length-3)]; const cands=[];
      for(const c of cols){
        const r=reach(s,c,supply[c]); const sizes=new Set(); const chunk=Math.max(1,Math.round(base*(0.8+rnd()*0.8)));
        if(r>0){ sizes.add(Math.min(r,chunk)); sizes.add(Math.min(r,chunk*2)); if(r<=base*4) sizes.add(r);
          if(supply[c]>r&&!parked[c]&&o<target){ sizes.add(Math.min(supply[c],r+Math.max(1,Math.round((supply[c]-r)*0.5)))); sizes.add(r+Math.min(supply[c]-r,2)); } }
        else if(!parked[c]&&o<target){ sizes.add(Math.min(supply[c],chunk)); sizes.add(Math.max(1,Math.ceil(supply[c]/2))); }
        const rPrev=prev?reach(prev,c,Math.min(supply[c],cellsOf(prev.grid,c))):0;
        for(let n of sizes){ if(supply[c]-n>0&&supply[c]-n<=1&&r>=supply[c]) n=supply[c];
          const t=Lo.cloneState(s); feed(t,c,n); const o2=occ(t); if(o2>=5&&left-n>0) continue;
          let sc=Math.abs(o2-target)*3; if(o2>target) sc+=4; if(prev&&rPrev<n) sc-=2.5; if(r===0) sc+=o<target?1:6;
          if(n>base*3) sc+=(n/base-3); if(n<base*0.5) sc+=1; sc+=rnd()*1.2; cands.push({c:c,n:n,sc:sc}); }
      }
      if(!cands.length) return null; cands.sort((a,b)=>a.sc-b.sc); const p=cands[0];
      hist.push(Lo.cloneState(s)); supply[p.c]-=p.n; left-=p.n; feed(s,p.c,p.n); seq.push({c:p.c,n:p.n});
      if(seq.length>200) return null;
    }
    return cells(s.grid)===0?{lv:lv,seq:seq,edits:0}:null;
  }
  function stallTable(lv,seq,look){
    const Lo=L(); const M=seq.length; const states=[]; const s=probe(lv);
    for(let i=0;i<M;i++){states.push(Lo.cloneState(s)); feed(s,seq[i].c,seq[i].n);}
    const tab=[];
    for(let i=0;i<M;i++){ const row=new Float32Array(M); const st=states[i]; const o=occ(st);
      for(let j=i+1;j<M;j++){ if(look&&j>i+look){ row[j]=0.5; continue; } const t=Lo.cloneState(st); feed(t,seq[j].c,seq[j].n); const o2=occ(t); row[j]=o2>=5?2:(o2>o?1:(o2<o?-0.5:0)); }
      tab.push(row); }
    return {tab:tab,occs:states.map(occ)};
  }
  function layoutScore(tab,occs,assign,K){
    const M=assign.length; const next=new Array(K).fill(M); const nxt=new Array(M);
    for(let i=M-1;i>=0;i--){nxt[i]=next[assign[i]];next[assign[i]]=i;}
    const front=next.slice(); let sc=0;
    for(let i=0;i<M;i++){ const c=assign[i]; let alts=0,bad=0;
      for(let k=0;k<K;k++){ if(k===c||front[k]>=M) continue; alts++; const v=tab[i][front[k]]; if(v>=2) bad+=1; else if(v>=1) bad+=occs[i]>=3?0.7:0.4; }
      const w=i>M*0.4?1.5:1; if(alts) sc+=w*bad/(alts+1); else if(i<M-3) sc-=0.3*w; front[c]=nxt[i]; }
    return sc;
  }
  function optimize(lv,seq,rnd,iters,restarts,look){
    const K=lv.columns.length,M=seq.length; const T=stallTable(lv,seq,look); const cap=Math.ceil(M/K*1.6)+1;
    let best=null,bestS=-1e9;
    for(let rs=0;rs<restarts;rs++){
      const a=[]; const len=new Array(K).fill(0); let cur=Math.floor(rnd()*K),run=0;
      for(let i=0;i<M;i++){ if(run<=0||len[cur]>=cap){ const cs=[]; for(let c=0;c<K;c++) if(len[c]<cap) cs.push(c); cur=cs[Math.floor(rnd()*cs.length)]; run=1+Math.floor(rnd()*3);} a.push(cur);len[cur]++;run--; }
      let sc=layoutScore(T.tab,T.occs,a,K);
      for(let it=0;it<iters;it++){ const i=Math.floor(rnd()*M);
        if(rnd()<0.3){ const j=Math.floor(rnd()*M); if(a[i]===a[j]) continue; let t=a[i];a[i]=a[j];a[j]=t; const s2=layoutScore(T.tab,T.occs,a,K); if(s2>=sc||rnd()<0.005) sc=s2; else {t=a[i];a[i]=a[j];a[j]=t;} }
        else { const k=Math.floor(rnd()*K); if(k===a[i]||len[k]>=cap||len[a[i]]<=3) continue; const old=a[i]; a[i]=k; const s2=layoutScore(T.tab,T.occs,a,K); if(s2>=sc||rnd()<0.005){len[old]--;len[k]++;sc=s2;} else a[i]=old; } }
      if(sc>bestS){bestS=sc;best=a.slice();}
    }
    return best;
  }
  function mk(lv,seq,assign){
    const K=lv.columns.length; const columns=[]; for(let i=0;i<K;i++) columns.push([]);
    for(let i=0;i<seq.length;i++) columns[assign[i]].push({c:seq[i].c,n:seq[i].n,hidden:false});
    const out=Object.assign({},lv,{columns:columns,solution:assign.slice(),par:assign.length});
    delete out.keys; delete out.key; delete out.sealed; return out;
  }
  function candidate(lv,k,cands,opts){
    const rnd=mulberry(lv.id*131+k*7919+ (opts.salt||0));
    const kind=k%4; let b;
    const boxes=opts.boxes||[24,20,28,22][Math.floor(k/4)%4];
    const tg=opts.target||4;
    if(kind===0||kind===2) b=buildGate(lv,rnd,tg,{cands:cands,gi:Math.floor(k/2)%(opts.pool||4),pool:opts.pool,boxes:boxes,maxE:opts.maxE,dip:opts.dip});
    else if(kind===1) b=buildSingle(lv,rnd,tg,{boxes:boxes+2,maxE:opts.maxE,minS:opts.minS,dip:opts.dip});
    else b=buildChain(lv,rnd,tg,{boxes:boxes+4});
    if(!b||b.seq.length<lv.columns.length*3) return null;
    if(opts.merge){ b=Object.assign({},b,{seq:mergeSeq(b.lv,b.seq,Math.max(8,Math.round(cells(b.lv.grid)/opts.merge)))}); if(b.seq.length<lv.columns.length*3) return null; }
    const assign=optimize(b.lv,b.seq,rnd,opts.iters||1000,opts.restarts||3,opts.look);
    if(new Set(assign).size<lv.columns.length) return null;
    return {b:b,assign:assign,lv:mk(b.lv,b.seq,assign),rnd:rnd,k:k};
  }
  function search(lv,opts){
    opts=opts||{}; const cands=opts.cands||gateCands(lv,opts.triples); let best=null;
    const budget=opts.budget||12, goal=opts.goal!=null?opts.goal:0.03, T=opts.T||30;
    for(let k=opts.start||0;k<(opts.start||0)+budget;k++){
      const c=candidate(lv,k,cands,opts); if(!c) continue;
      c.m=worst(c.lv,T,opts.seedBase!=null?opts.seedBase:101);
      if(!best||c.m<best.m) best=c;
      if(c.m<=goal) break;
    }
    return best;
  }
  function refine(c,iters,T){
    const K=c.lv.columns.length,M=c.b.seq.length,cap=Math.ceil(M/K*1.7)+1; const rnd=mulberry(c.lv.id*17+3);
    const ev=(a)=>{const nl=mk(c.b.lv,c.b.seq,a); const r0=rate(nl,0,T,11),r1=rate(nl,0.25,T,12),r2=rate(nl,0.5,T,13); return Math.max(r0,r1,r2)+(r0+r1+r2)*0.3;};
    let a=c.assign.slice(),sc=ev(a);
    for(let it=0;it<iters&&sc>0;it++){ const b=a.slice(); const i=Math.floor(rnd()*M);
      if(rnd()<0.4){const j=Math.floor(rnd()*M);const t=b[i];b[i]=b[j];b[j]=t;} else b[i]=Math.floor(rnd()*K);
      const len=new Array(K).fill(0); b.forEach(x=>len[x]++); if(len.some(l=>l>cap||l<3)) continue;
      const s2=ev(b); if(s2<=sc){a=b;sc=s2;} }
    return Object.assign({},c,{assign:a,lv:mk(c.b.lv,c.b.seq,a)});
  }

  function dipTarget(t,p){ if(p<0.12) return Math.min(t,2); if(p>0.38&&p<0.5) return Math.min(t,2); if(p>0.68&&p<0.8) return Math.min(t,2); return t; }
  function mergeSeq(lv,seq,maxN){
    const Lo=L(); const out=[]; const s=probe(lv);
    for(let i=0;i<seq.length;i++){
      const cur={c:seq[i].c,n:seq[i].n};
      while(i+1<seq.length&&seq[i+1].c===cur.c&&cur.n+seq[i+1].n<=maxN){
        const t=Lo.cloneState(s); feed(t,cur.c,cur.n+seq[i+1].n);
        const u=Lo.cloneState(s); feed(u,cur.c,cur.n); feed(u,seq[i+1].c,seq[i+1].n);
        if(occ(t)!==occ(u)||cells(t.grid)!==cells(u.grid)) break;
        cur.n+=seq[i+1].n; i++;
      }
      feed(s,cur.c,cur.n); out.push(cur);
    }
    return out;
  }
  // Casual player: taps a box whose colour is exposed, preferring ones that look fully clearable.
  function casualOut(start,rnd){
    const Lo=L(); const s=Lo.cloneState(start);
    for(let k=0;k<600;k++){
      const ms=moves(s); if(!ms.length) return cells(s.grid)===0;
      const ex={}; for(const p of Lo.exposed(s.grid,s.crates)){ const v=s.grid[p[0]][p[1]]; ex[v]=(ex[v]||0)+1; }
      const full=ms.filter(m=>{const b=s.columns[m][0]; return (ex[b.c]||0)>=b.n;});
      const part=ms.filter(m=>ex[s.columns[m][0].c]);
      const pool=full.length?full:(part.length?part:ms);
      const r=step(s,pool[Math.floor(rnd()*pool.length)]); if(r===1) return true; if(r<0) return false;
    }
    return false;
  }
  function casualRate(lv,T,seed){ const st=L().fresh(lv,5); const rnd=mulberry(seed==null?lv.id*3571+91:seed); let w=0; for(let i=0;i<T;i++) if(casualOut(st,rnd)) w++; return w/T; }
  function sig(s){ return s.columns.map(c=>c.length).join(',')+'|'+s.slots.map(x=>x?x.c+':'+x.n+(x.slotLinkGroup?'L':''):'').sort().join(',')+'|'+cells(s.grid); }
  function canWin(start,budget){
    const Lo=L(); let nodes=0; const dead=new Set();
    function dfs(s){
      if(nodes>=budget) return false;
      const key=sig(s); if(dead.has(key)) return false;
      const kids=[];
      for(const c of moves(s)){ nodes++; const n=Lo.cloneState(s); const r=step(n,c); if(r===1) return true; if(r<0) continue;
        let used=0,left=0; for(const x of n.slots) if(x){used++;left+=x.n;} kids.push({n:n,v:cells(n.grid)+used*used*9+left*0.5}); }
      kids.sort((a,b)=>a.v-b.v);
      for(const k of kids) if(dfs(k.n)) return true;
      dead.add(key); return false;
    }
    return dfs(start);
  }
  // Strategy proxy: surviving options at the narrowest decision of the front, middle and tail phases.
  function strategies(lv,budget){
    const Lo=L(); budget=budget||200; const s=Lo.fresh(lv,5); const N=lv.solution.length;
    const ph=[[],[],[]], ph2=[[],[],[]];
    for(let i=0;i<N;i++){
      const ms=moves(s);
      if(ms.length>=2){
        const lc=Lo.linkedCols(s,lv.solution[i]); let v=0;
        for(const m of ms){
          if(m===lv.solution[i]||(lc.length>1&&lc.indexOf(m)>=0)){v++;continue;}
          const t=Lo.cloneState(s); const r=step(t,m); if(r===1){v++;continue;} if(r<0) continue;
          if(canWin(t,budget)) v++;
        }
        (ms.length>=3?ph:ph2)[Math.min(2,Math.floor(i*3/N))].push(v);
      }
      if(step(s,lv.solution[i])!==0) break;
    }
    // A phase without any 3-way choice falls back to its 2-way choices.
    for(let k=0;k<3;k++) if(!ph[k].length) ph[k]=ph2[k];
    const b=ph.map(a=>a.length?Math.min.apply(null,a):1);
    return {count:b[0]*b[1]*b[2],b:b,forced:ph.map(a=>a.filter(x=>x===1).length)};
  }
  // Fatal-decision coverage per phase (immediate loss or occupancy-raising traps).
  function trapPhases(lv){
    const Lo=L(); const s=Lo.fresh(lv,5); const N=lv.solution.length; const th=[0,0,0];
    for(let i=0;i<N;i++){
      const ms=moves(s); const lc=Lo.linkedCols(s,lv.solution[i]); let hit=false;
      for(const m of ms){ if(m===lv.solution[i]||(lc.length>1&&lc.indexOf(m)>=0)) continue;
        const t=Lo.cloneState(s); const r=step(t,m); if(r<0||(r===0&&occ(t)>occ(s)&&occ(t)>=4)){hit=true;break;} }
      if(hit) th[Math.min(2,Math.floor(i*3/N))]++;
      if(step(s,lv.solution[i])!==0) break;
    }
    return th;
  }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function ok(lv){ return L().replay(lv).ok; }
  // Re-attach key locks and sealed columns onto a rebuilt queue.
  function attachLocks(orig,lv){
    const Lo=L(); const out=clone(lv);
    const ks=(orig.keys&&orig.keys.length)?orig.keys:(orig.key?[orig.key]:[]);
    if(ks.length){
      const placed=[];
      for(const k of ks){
        const st=Lo.fresh(out,5); st.keys=[{r:k.r,c:k.c,col:0,color:k.color,got:false}]; st.key=st.keys[0];
        let at=-1; const steps=mapSteps(out); if(!steps) return null; const pos=steps.map(x=>[x.ci,x.ri,x.box.linkGroup!=null]);
        for(let i=0;i<out.solution.length;i++){ const c=out.solution[i]; Lo.place(st,c); Lo.resolve(st); if(at<0&&st.keys[0].got) at=i; }
        const order=[]; for(let i=Math.max(0,at+1);i<pos.length;i++) if(!pos[i][2]) order.push(i);
        order.sort((a,b)=>((pos[a][1]===0?0:1)-(pos[b][1]===0?0:1))||a-b);
        let chosen=null;
        for(const i of order){
          const c=pos[i][0],r=pos[i][1];
          if(placed.some(p=>p.col===c&&(p.lockRow||0)===r)) continue;
          const nk={r:k.r,c:k.c,col:c,color:k.color}; if(r>0) nk.lockRow=r;
          const test=Object.assign({},out,{keys:placed.concat([nk])}); test.key=test.keys[0];
          if(ok(test)){chosen=nk;break;}
        }
        if(!chosen) return null;
        placed.push(chosen);
      }
      out.keys=placed; out.key=placed[0];
    }
    if(orig.sealed&&orig.sealed.length){
      const sealed=[];
      for(const sd of orig.sealed){
        let got=null;
        const cs=[sd.col].concat(out.columns.map((_,i)=>i).filter(i=>i!==sd.col));
        for(const c of cs){ if(sealed.some(x=>x.col===c)) continue; const t=Object.assign({},out,{sealed:sealed.concat([{col:c,n:sd.n}])}); if(ok(t)){got={col:c,n:sd.n};break;} }
        if(!got) return null; sealed.push(got);
      }
      out.sealed=sealed;
    }
    return out;
  }
  function mapSteps(lv){
    const ptr=lv.columns.map(()=>0); const steps=[];
    for(let s=0;s<lv.solution.length;s++){
      const ci=lv.solution[s],ri=ptr[ci],box=lv.columns[ci][ri]; if(!box) return null;
      steps.push({s:s,ci:ci,ri:ri,box:box});
      if(box.linkGroup!=null){ const gid=box.linkGroup; for(let c=0;c<lv.columns.length;c++) while(ptr[c]<lv.columns[c].length&&lv.columns[c][ptr[c]].linkGroup===gid) ptr[c]++; }
      else ptr[ci]++;
    }
    return steps;
  }
  function linkAt(lv,i,sz,gid){
    const steps=mapSteps(lv); if(!steps||i+sz>steps.length) return null;
    const grp=steps.slice(i,i+sz); if(grp.some(m=>m.box.linkGroup!=null)) return null;
    const cols=Array.from(new Set(grp.map(m=>m.ci))).sort((a,b)=>a-b);
    for(let k=1;k<cols.length;k++) if(cols[k]-cols[k-1]!==1) return null;
    const rows=grp.map(m=>m.ri); if(Math.max.apply(null,rows)-Math.min.apply(null,rows)>2) return null;
    const c=clone(lv); for(const m of grp){ c.columns[m.ci][m.ri].linkGroup=gid; c.columns[m.ci][m.ri].hidden=false; }
    c.solution.splice(i+1,sz-1); c.par=c.solution.length;
    if(!ok(c)) return null;
    const maxLen=Math.max.apply(null,lv.columns.map(x=>x.length)); const f=maxLen>1?(rows.reduce((a,b)=>a+b,0)/rows.length)/(maxLen-1):0;
    return {lv:c,wave:f<0.34?0:(f<0.67?1:2)};
  }
  function linkStats(lv){
    const g={}; const maxLen=Math.max.apply(null,lv.columns.map(x=>x.length));
    lv.columns.forEach(col=>col.forEach((b,ri)=>{ if(b.linkGroup!=null){ (g[b.linkGroup]=g[b.linkGroup]||[]).push(ri); } }));
    const w=[0,0,0]; let l3=0;
    for(const k in g){ const rs=g[k]; if(rs.length>=3) l3++; const f=maxLen>1?(rs.reduce((a,b)=>a+b,0)/rs.length)/(maxLen-1):0; w[f<0.34?0:(f<0.67?1:2)]++; }
    return {w:w,l3:l3};
  }
  function addLinks(lv,plan,rnd,evalT){
    let cur=lv,gid=1; let base=evalT?worst(cur,evalT,201):0;
    for(const p of plan){
      const opts=[];
      for(let i=0;i+p.sz<=cur.solution.length;i++){ const r=linkAt(cur,i,p.sz,gid); if(r&&(p.wave<0||r.wave===p.wave)) opts.push(r.lv); }
      if(!opts.length) continue;
      let pick=null,pm=1e9; const n=Math.min(opts.length,evalT?3:1);
      for(let q=0;q<n;q++){ const o=opts[Math.floor(rnd()*opts.length)]; const m=evalT?worst(o,evalT,201):0; if(m<pm){pm=m;pick=o;} if(m<=base) break; }
      if(p.optional&&pm>base+0.02) continue;
      cur=pick; base=pm; gid++;
    }
    return cur;
  }
  function addHidden(lv,count,rnd,nearTop){
    const cands=[];
    for(let c=0;c<lv.columns.length;c++) for(let r=1;r<lv.columns[c].length;r++){ const b=lv.columns[c][r]; if(b.linkGroup==null) cands.push({c:c,r:r,b:b}); }
    if(nearTop) cands.sort((a,b)=>a.r-b.r||a.c-b.c);
    else { for(let i=cands.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); const t=cands[i]; cands[i]=cands[j]; cands[j]=t; } cands.sort((a,b)=>(a.r>5?1:0)-(b.r>5?1:0)); }
    const used={}; let n=0;
    for(const x of cands){ if(n>=count) break; if(used[x.c]) continue; if(nearTop&&x.r>2) continue; x.b.hidden=true; used[x.c]=1; n++; }
    for(const x of cands){ if(n>=count) break; if(!x.b.hidden){ x.b.hidden=true; n++; } }
    return lv;
  }


  // Simulate a sequence that contains planned linked groups.
  function simLinked(lv,seq,groups){
    const Lo=L(); const s=probe(lv); const gAt={}; for(const g of groups) gAt[g.i]=g;
    for(let i=0;i<seq.length;){
      const g=gAt[i];
      if(g){
        if(5-occ(s)<g.sz) return false;
        s.columns[0]=seq.slice(i,i+g.sz).map(x=>({c:x.c,n:x.n,hidden:false,count:0,countColor:0,link:null,linkGroup:900+i}));
        if(!Lo.place(s,0).ok) return false; Lo.resolve(s); s.columns[0]=[];
        if(occ(s)>=5&&cells(s.grid)>0) return false; i+=g.sz; continue;
      }
      if(occ(s)>=5) return false;
      feed(s,seq[i].c,seq[i].n); i++;
      if(occ(s)>=5&&cells(s.grid)>0) return false;
    }
    return cells(s.grid)===0;
  }
  function planLinks(lv,seq0,plan,rnd){
    let seq=seq0.map(x=>({c:x.c,n:x.n})); let groups=[]; const M=seq.length;
    for(const p of plan){
      const lo=Math.floor(M*[0.0,0.36,0.68][p.w]), hi=Math.floor(M*[0.3,0.64,0.97][p.w]);
      const idxs=[]; for(let i=lo;i+p.sz<=Math.min(M,hi+p.sz);i++) idxs.push(i);
      for(let i=idxs.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); const t=idxs[i]; idxs[i]=idxs[j]; idxs[j]=t; }
      const free=i=>groups.every(g=>i+p.sz<=g.i||i>=g.i+g.sz);
      let found=null;
      for(const i of idxs){ if(!free(i)) continue; const gs=groups.concat([{i:i,sz:p.sz,w:p.w}]); if(simLinked(lv,seq,gs)){found={seq:seq,gs:gs};break;} }
      if(!found){
        outer: for(const i of idxs.slice(0,8)){ if(!free(i)) continue;
          for(let back=1;back<=6;back++){ const j=i-back; if(j<0) break; if(groups.some(g=>j>=g.i&&j<g.i+g.sz)) break;
            for(let fwd=1;fwd<=8;fwd++){ const to=i+p.sz+fwd; if(to>M) break; if(groups.some(g=>g.i>j&&g.i<to)) break;
              const s2=seq.slice(); const x=s2.splice(j,1)[0]; s2.splice(to-1,0,x);
              const gs=groups.concat([{i:i-1,sz:p.sz,w:p.w}]);
              if(simLinked(lv,s2,gs)){found={seq:s2,gs:gs};break outer;} } } }
      }
      if(!found){ if(p.optional) continue; return null; }
      seq=found.seq; groups=found.gs;
    }
    return {seq:seq,groups:groups};
  }
  // Build a linked level from a sequence, a layout and planned groups.
  function mkLinked(lv,seq,assign,groups){
    const out=mk(lv,seq,assign); if(!groups||!groups.length) return out;
    const ptr=out.columns.map(()=>0); const pos=assign.map(c=>[c,ptr[c]++]);
    const skip=new Set(); let gid=1;
    for(const g of groups){ for(let t=0;t<g.sz;t++){ const p=pos[g.i+t]; out.columns[p[0]][p[1]].linkGroup=gid; if(t>0) skip.add(g.i+t); } gid++; }
    out.solution=assign.filter((_,i)=>!skip.has(i)); out.par=out.solution.length;
    return out;
  }
  function linkedValid(lv,groups){
    if(!ok(lv)) return false;
    const g={}; const maxLen=Math.max.apply(null,lv.columns.map(x=>x.length));
    lv.columns.forEach((col,ci)=>col.forEach((b,ri)=>{ if(b.linkGroup!=null) (g[b.linkGroup]=g[b.linkGroup]||[]).push([ci,ri]); }));
    for(let i=0;i<groups.length;i++){ const m=g[i+1]; const cs=Array.from(new Set(m.map(x=>x[0]))).sort((x,y)=>x-y);
      for(let k=1;k<cs.length;k++) if(cs[k]-cs[k-1]!==1) return false;
      const rs=m.map(x=>x[1]); if(Math.max.apply(null,rs)-Math.min.apply(null,rs)>2) return false;
      const f=maxLen>1?(rs.reduce((x,y)=>x+y,0)/rs.length)/(maxLen-1):0; const w=f<0.34?0:(f<0.67?1:2);
      if(groups[i].w>=0&&w!==groups[i].w) return false; }
    return true;
  }

  function wavesOf(a,groups,K){
    const len=new Array(K).fill(0); const rows=a.map(x=>len[x]++); const maxLen=Math.max.apply(null,len);
    const w=[0,0,0]; let l3=0;
    for(const g of groups){ let mn=1e9,mx=-1,sum=0; const cs=new Set();
      for(let t=0;t<g.sz;t++){ const r=rows[g.i+t]; if(r<mn)mn=r; if(r>mx)mx=r; sum+=r; cs.add(a[g.i+t]); }
      if(mx-mn>2) return null;
      const arr=Array.from(cs).sort((x,y)=>x-y); for(let k=1;k<arr.length;k++) if(arr[k]-arr[k-1]!==1) return null;
      const f=maxLen>1?(sum/g.sz)/(maxLen-1):0; w[f<0.34?0:(f<0.67?1:2)]++; if(g.sz>=3) l3++; }
    return {w:w,l3:l3,len:len};
  }
  function linkedCandidate(c,plan,rnd,opts){
    opts=opts||{};
    const pl=planLinks(c.b.lv,c.b.seq,plan,rnd); if(!pl) return null;
    const lv=c.b.lv,seq=pl.seq,groups=pl.groups; const K=lv.columns.length,M=seq.length;
    const T=stallTable(lv,seq,opts.look); const cap=Math.ceil(M/K*1.7)+1;
    const inG=new Array(M).fill(-1); groups.forEach((g,gi)=>{ for(let t=0;t<g.sz;t++) inG[g.i+t]=gi; });
    const need3w=opts.all3!==false;
    const evalA=a=>{ const W=wavesOf(a,groups,K); if(!W) return -1e9; if(W.len.some(l=>l<2||l>cap)) return -1e9;
      let pen=0; if(need3w) for(let i=0;i<3;i++) if(!W.w[i]) pen+=20;
      return layoutScore(T.tab,T.occs,a,K)-pen; };
    let best=null,bs=-1e9;
    for(let rs=0;rs<(opts.restarts||2);rs++){
      let a=rs===0?c.assign.slice():seq.map(()=>Math.floor(rnd()*K));
      for(const g of groups){ const k=a[g.i]; for(let t=0;t<g.sz;t++) a[g.i+t]=k; }
      let sc=evalA(a);
      if(sc<=-1e9){ a=seq.map((_,i)=>Math.floor(i/2)%K); for(const g of groups){ const k=a[g.i]; for(let t=0;t<g.sz;t++) a[g.i+t]=k; } sc=evalA(a); }
      for(let it=0;it<(opts.iters||1200);it++){
        const b=a.slice(); const i=Math.floor(rnd()*M);
        if(inG[i]>=0){ const g=groups[inG[i]]; const k=Math.floor(rnd()*K); const mode=rnd();
          for(let t=0;t<g.sz;t++) b[g.i+t]=mode<0.45?k:Math.min(K-1,k+(t>0?1:0)); }
        else if(rnd()<0.4){ const j=Math.floor(rnd()*M); if(inG[j]>=0||b[i]===b[j]) continue; const t=b[i]; b[i]=b[j]; b[j]=t; }
        else b[i]=Math.floor(rnd()*K);
        const s2=evalA(b); if(s2<=-1e9) continue;
        if(s2>=sc||rnd()<0.01){ a=b; sc=s2; }
        if(sc>bs){ bs=sc; best=a.slice(); }
      }
    }
    if(!best) return null;
    const W=wavesOf(best,groups,K); if(need3w&&W.w.some(x=>!x)) return null;
    const out=mkLinked(lv,seq,best,groups); if(!ok(out)) return null;
    return {b:Object.assign({},c.b,{seq:seq}),assign:best,lv:out,groups:groups,k:c.k};
  }


  // ---- Lose-streak assist: reorder only the bottom queue, one small step at a time. ----
  function solvePath(start,budget){
    const Lo=L(); let nodes=0; const dead=new Set(); const path=[];
    function dfs(s){
      if(nodes>=budget) return false;
      const key=sig(s); if(dead.has(key)) return false;
      const kids=[];
      for(const c of moves(s)){ nodes++; const n=Lo.cloneState(s); const r=step(n,c); if(r===1){path.push(c);return true;} if(r<0) continue;
        let used=0,left=0; for(const x of n.slots) if(x){used++;left+=x.n;} kids.push({c:c,n:n,v:cells(n.grid)+used*used*9+left*0.5}); }
      kids.sort((x,y)=>x.v-y.v);
      for(const k of kids){ path.push(k.c); if(dfs(k.n)) return true; path.pop(); }
      dead.add(key); return false;
    }
    return dfs(start)?path.slice():null;
  }
  function easeScore(lv,T){
    return casualRate(lv,T,lv.id*13+1)*0.5+rate(lv,0,T,lv.id*13+2)*0.25+rate(lv,0.25,T,lv.id*13+3)*0.25;
  }
  function lockedSet(lv){
    const s={}; const ks=(lv.keys&&lv.keys.length)?lv.keys:(lv.key?[lv.key]:[]);
    for(const k of ks) s[k.col+':'+(k.lockRow||0)]=1; return s;
  }
  function movable(b){ return b&&b.linkGroup==null&&(b.link==null||b.link===false)&&!b.locked&&!b.count; }
  function withPath(lv,budget){ const p=solvePath(L().fresh(lv,5),budget||500); if(!p) return null; return Object.assign({},lv,{solution:p,par:p.length}); }
  function swapCands(lv){
    const lock=lockedSet(lv); const cands=[]; const K=lv.columns.length;
    for(let c=0;c<K;c++){ const col=lv.columns[c];
      for(let r=0;r<col.length-1;r++){ if(!movable(col[r])||lock[c+':'+r]) continue;
        for(let q=r+1;q<Math.min(col.length,r+4);q++){ if(!movable(col[q])||lock[c+':'+q]) continue; if(col[r].c===col[q].c&&col[r].n===col[q].n) continue; cands.push([c,r,c,q]); } } }
    for(let c=0;c<K;c++) for(let e=c+1;e<K;e++) for(let r=0;r<Math.min(3,lv.columns[c].length,lv.columns[e].length);r++){
      const A=lv.columns[c][r],B=lv.columns[e][r]; if(!movable(A)||!movable(B)||lock[c+':'+r]||lock[e+':'+r]) continue; if(A.c===B.c&&A.n===B.n) continue; cands.push([c,r,e,r]); }
    return cands;
  }
  function applySwap(lv,sw){
    const o=clone(lv); const c1=sw[0],r1=sw[1],c2=sw[2],r2=sw[3];
    const A=o.columns[c1][r1],B=o.columns[c2][r2];
    o.columns[c1][r1]=Object.assign({},B,{hidden:!!A.hidden}); o.columns[c2][r2]=Object.assign({},A,{hidden:!!B.hidden});
    return o;
  }
  const PITY_GOALS=[0.12,0.22,0.32,0.42,0.52];
  function wideCands(lv,rnd){
    const lock=lockedSet(lv); const pos=[];
    lv.columns.forEach((col,c)=>col.forEach((b,r)=>{ if(movable(b)&&!lock[c+':'+r]) pos.push([c,r]); }));
    const out=[]; if(pos.length<2) return out;
    for(let i=0;i<80;i++){ const a=pos[Math.floor(rnd()*pos.length)], b=pos[Math.floor(rnd()*pos.length)];
      const A=lv.columns[a[0]][a[1]], B=lv.columns[b[0]][b[1]]; if(A.c===B.c&&A.n===B.n) continue; out.push([a[0],a[1],b[0],b[1]]); }
    return out;
  }
  function pityStep(lv,rnd,T,cur,goal,lim0,budget,wide){
    const cands=wide?wideCands(lv,rnd):swapCands(lv);
    for(let i=cands.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); const t=cands[i]; cands[i]=cands[j]; cands[j]=t; }
    let best=null; const lim=Math.min(cands.length,lim0||16);
    for(let i=0;i<lim;i++){
      const s=withPath(applySwap(lv,cands[i]),budget); if(!s) continue;
      const sc=easeScore(s,T); if(sc<=cur) continue;
      const dist=Math.abs(sc-goal);
      if(!best||dist<best.dist) best={lv:s,sc:sc,dist:dist,sw:cands[i]};
      if(dist<=0.05) break;
    }
    return best;
  }

  function buildPity(lv,steps,quick){
    const T=quick?6:16;
    const base=withPath(clone(lv))||withPath(clone(lv),2000)||clone(lv); let cur=base, sc=easeScore(base,T); const b0=sc; const rnd=mulberry(lv.id*977+5); const out=[];
    for(let i=0;i<steps;i++){
      const goal=Math.min(0.95,b0+PITY_GOALS[Math.min(i,PITY_GOALS.length-1)]);
      let nx=quick?pityStep(cur,rnd,T,sc,goal,6):pityStep(cur,rnd,T,sc,goal);
      if(!nx&&!quick) nx=pityStep(cur,rnd,T,sc,goal); if(!nx&&!quick) nx=pityStep(cur,rnd,T,sc,goal,48,1500); if(!nx&&!quick) nx=pityStep(cur,rnd,T,sc,goal,60,1500,true); if(!nx) break;
      cur=nx.lv; sc=nx.sc; out.push(nx.sw);
    }
    return out;
  }
  const pityCache={};
  function pityLadder(lv,steps){
    let sw=lv.pity;
    if(!sw){ const key=lv.id+':'+(lv.solution||[]).join(''); sw=pityCache[key]||(pityCache[key]=buildPity(lv,5,true)); }
    if(!sw.length) return null;
    let o=clone(lv);
    for(let i=0;i<Math.min(steps,sw.length);i++) for(let j=0;j+3<sw[i].length;j+=4) o=applySwap(o,sw[i].slice(j,j+4));
    return withPath(o)||withPath(o,1500)||o;
  }

  // ---- Endless tuning ----
  function endlessPlan(pace){
    return pace==='super'?[{w:0,sz:2},{w:1,sz:3},{w:2,sz:2},{w:0,sz:3,optional:true}]:[{w:0,sz:2},{w:1,sz:3},{w:2,sz:2}];
  }
  function endlessCandidate(lv,k,cands){
    const hs=lv.pace==='hard'||lv.pace==='super';
    const tot=cells(lv.grid);
    const o={minS:Math.max(4,Math.round(tot/110)),merge:10,iters:hs?120:500,restarts:1,look:16,maxE:Math.round(tot*0.02),boxes:[26,24,28,22][Math.floor(k/4)%4]};
    let c=candidate(lv,k%4===3?k+1:k,cands,o); if(!c) return null;
    if(hs){ c=linkedCandidate(c,endlessPlan(lv.pace),mulberry(lv.id*31+k),{iters:900,restarts:1,look:16}); if(!c) return null; }
    let out=attachLocks(lv,c.lv); if(!out) return null;
    if(!hs){ let gid=1; for(let i=2;i+2<=out.solution.length&&gid<=2;i+=3){ const r=linkAt(out,i,2,gid); if(r){ out=r.lv; gid++; } } }
    return {c:c,lv:out};
  }
  function tuneEndless(lv,opts){
    opts=opts||{}; const cands=gateCands(lv,false); const goal=limitFor(lv);
    let best=null; const budget=opts.budget||8;
    for(let k=0;k<budget;k++){
      const r=endlessCandidate(lv,k,cands); if(!r) continue;
      const m=worst(r.lv,opts.T||16,101);
      if(!best||m<best.m) best={lv:r.lv,m:m,k:k};
      if(m<=goal*0.5) break;
    }
    return best;
  }
  function encodeQueue(base,lv){
    const edits=[]; for(let r=0;r<lv.grid.length;r++) for(let c=0;c<lv.grid[r].length;c++) if(lv.grid[r][c]!==base.grid[r][c]) edits.push(r*64+c,lv.grid[r][c]);
    const cols=lv.columns.map(col=>col.map(b=>b.c+'.'+b.n+(b.linkGroup!=null?'.'+b.linkGroup:'')).join(','));
    const ks=(lv.keys||[]).map(k=>k.col*100+(k.lockRow||0));
    return [edits.join(','),cols.join('|'),lv.solution.join(''),ks.join(',')];
  }
  function decodeQueue(base,enc){
    const lv=clone(base); delete lv.keys; delete lv.key;
    if(enc[0]){ if(enc[0][0]==='G'){ const s=enc[0].slice(1), N=lv.grid.length; for(let r=0;r<N;r++) for(let c=0;c<N;c++) lv.grid[r][c]=parseInt(s[r*N+c],36); } else { const e=enc[0].split(',').map(Number); for(let i=0;i<e.length;i+=2) lv.grid[Math.floor(e[i]/64)][e[i]%64]=e[i+1]; } }
    lv.columns=enc[1].split('|').map(s=>s?s.split(',').map(t=>{ const p=t.split('.').map(Number); const b={c:p[0],n:p[1],hidden:false}; if(p.length>2) b.linkGroup=p[2]; return b; }):[]);
    lv.solution=enc[2].split('').map(Number); lv.par=lv.solution.length;
    const ks=(base.keys&&base.keys.length)?base.keys:(base.key?[base.key]:[]);
    if(ks.length&&enc[3]){ const q=enc[3].split(',').map(Number); lv.keys=ks.map((k,i)=>{ const nk={r:k.r,c:k.c,col:Math.floor(q[i]/100),color:k.color}; if(q[i]%100) nk.lockRow=q[i]%100; return nk; }); lv.key=lv.keys[0]; }
    if(enc[4]!=null) lv.pity=enc[4]?enc[4].split(',').map(t=>t.split('.').map(Number)):[];
    if(enc[5]){ const ov=enc[5]; if(ov.palette) lv.palette=clone(ov.palette); if(ov.keys){ lv.keys=clone(ov.keys); lv.key=lv.keys[0]; } else if(ov.noKeys){ delete lv.keys; delete lv.key; } if(ov.crates) lv.crates=clone(ov.crates); else if(ov.noCrates) delete lv.crates; if(ov.sealed) lv.sealed=clone(ov.sealed); else if(ov.noSealed) delete lv.sealed; if(ov.name) lv.name=ov.name; }
    return lv;
  }
  // ---- v25.11.12 multi-path clear-then-random ----
  function solverValue(s){ let u=0,l=0; for(const x of s.slots) if(x){u++;l+=x.n;} return cells(s.grid)+u*u*9+l*0.5; }
  function solverPath(lv,seed){ const Lo=L(); const s=Lo.fresh(lv,5); Lo.resolve(s); return Lo.findSolution(s,{ms:60000,seed:seed||7}); }
  function noisyPath(start,rnd,noise,budget){
    const Lo=L(); let nodes=0; const dead=new Set(); const path=[];
    function dfs(s){
      if(nodes>=budget) return false;
      const key=sig(s); if(dead.has(key)) return false;
      const kids=[];
      for(const c of moves(s)){ nodes++; const n=Lo.cloneState(s); const r=step(n,c); if(r===1){path.push(c);return true;} if(r<0) continue;
        kids.push({c:c,n:n,v:solverValue(n)+rnd()*noise}); }
      kids.sort((a,b)=>a.v-b.v);
      for(const k of kids){ path.push(k.c); if(dfs(k.n)) return true; path.pop(); if(nodes>=budget) return false; }
      dead.add(key); return false;
    }
    return dfs(start)?path.slice():null;
  }
  // Distinct winning openings: stored solution, Logic.findSolution (seeds 7 and 99), random surviving prefixes
  // completed by a solver, randomized-order DFS, then local reorderings of those.
  function openingPaths(lv,want,seed,budget){
    const Lo=L(); const rnd=mulberry(seed); const tot=cells(lv.grid); const out=[]; const seen=new Set();
    const keyOf=p=>p.slice(0,Math.floor(p.length/2)).join(',');
    const add=p=>{ if(!p||!p.length) return; const k=keyOf(p); if(seen.has(k)) return; seen.add(k); out.push(p); };
    add(lv.solution);
    const st=Lo.fresh(lv,5); Lo.resolve(st);
    const sp=Lo.findSolution(st,{ms:60000,seed:7}); add(sp);
    const sp2=Lo.findSolution(st,{ms:60000,seed:99}); add(sp2);
    const nz=[0.03,0.08,0.15,0.3,0.6,1.5]; const B=budget||80;
    const K=lv.columns.length;
    for(let i=0;i<want*3&&out.length<Math.ceil(want/2);i++){
      const s=Lo.cloneState(st); const pre=[]; const len=K*(1+i%2); let bad=false;
      for(let j=0;j<len;j++){ const m=moves(s); if(!m.length){bad=true;break;} const c=m[Math.floor(rnd()*m.length)]; if(step(s,c)!==0){bad=true;break;} pre.push(c); }
      if(bad) continue;
      const rest=noisyPath(s,rnd,tot*0.02,B); if(rest) add(pre.concat(rest));
    }
    for(let i=0;i<want&&out.length<want;i++) add(noisyPath(st,rnd,tot*nz[i%6],B));
    for(let i=0;i<want&&out.length<want;i++){
      const base=out[Math.floor(rnd()*out.length)]; const k=Math.floor(rnd()*Math.max(1,Math.floor(base.length/2)));
      const s=Lo.cloneState(st); for(let j=0;j<k;j++) step(s,base[j]);
      const alts=moves(s).filter(c=>c!==base[k]); if(!alts.length) continue;
      const c=alts[Math.floor(rnd()*alts.length)]; if(step(s,c)!==0) continue;
      const rest=noisyPath(s,rnd,tot*nz[i%6],B); if(rest) add(base.slice(0,k).concat([c],rest));
    }
    for(let i=0;i<want*8&&out.length<want;i++){
      const base=out[Math.floor(rnd()*out.length)]; const h=Math.max(2,Math.floor(base.length/2));
      const p=base.slice(); const a=Math.floor(rnd()*h); const b=Math.min(p.length-1,a+1+Math.floor(rnd()*4));
      if(a===b) continue; const x=p.splice(a,1)[0]; p.splice(b,0,x);
      if(seen.has(keyOf(p))) continue;
      if(Lo.replay(Object.assign({},lv,{solution:p})).ok) add(p);
    }
    return {paths:out,solver:sp,solver2:sp2};
  }
  // Random taps pick uniformly among legal columns, as a player tapping a random front box would.
  function tapOut(start,rnd){
    const Lo=L(); const s=Lo.cloneState(start);
    for(let k=0;k<800;k++){
      if(cells(s.grid)===0) return true;
      const m=[]; for(let c=0;c<s.columns.length;c++) if(Lo.canPlaceColumn(s,c)) m.push(c);
      if(!m.length) return false;
      const r=Lo.tap(s,m[Math.floor(rnd()*m.length)]); if(!r.ok) return false;
      if(r.win) return true; if(r.lose) return false;
    }
    return cells(s.grid)===0;
  }
  function rateFrom(st,T,seed){ const rnd=mulberry(seed); let w=0; for(let t=0;t<T;t++) if(tapOut(st,rnd)) w++; return w/T; }
  function multiPath(lv,want,T,seed,budget){
    const Lo=L(); want=want||20; T=T||50; seed=seed==null?lv.id*4099+12:seed;
    const op=openingPaths(lv,want,seed,budget); const cache=new Map(); const rates=[];
    for(const p of op.paths){
      const s=Lo.fresh(lv,5); Lo.resolve(s); let at=0;
      for(const f of [0.25,0.5]){ const k=Math.floor(p.length*f); while(at<k) step(s,p[at++]);
        const key=sig(s); let r=cache.get(key);
        if(r==null){ r=rateFrom(s,T,seed*131+cache.size*7+1); cache.set(key,r); }
        rates.push(r); }
    }
    let solver=null;
    if(op.solver){ solver=[];
      for(const p of [op.solver,op.solver2]){ if(!p) continue; const f=Object.assign({},lv,{solution:p});
        solver.push(rateFrom(prefixState(f,0.25),100,lv.id*7919+25*31+17),rateFrom(prefixState(f,0.5),100,lv.id*7919+50*31+17)); }
    }
    return {n:op.paths.length,states:cache.size,max:Math.max.apply(null,rates),avg:rates.reduce((a,b)=>a+b,0)/rates.length,solver:solver};
  }
  // ---- v25.11.12 solution counting ----
  function fullKey(s){
    return s.columns.map(col=>col.map(b=> b.pair ? 'P'+b.pair.map(x=>x.c+'.'+x.n).join('_') : b.c+'.'+b.n+(b.hidden?'?':'')+(b.linkGroup!=null?'g'+b.linkGroup:'')+(b.link!=null?'l'+b.link:'')+(b.count?'k'+b.count:'')).join(',')).join('|')
     + '#' + s.slots.map(x=>x? x.c+'.'+x.n+(x.linkGroup!=null?'g'+x.linkGroup:'') : '').sort().join(',')
     + '#' + s.grid.map(r=>r.join('')).join('')
     + '#' + JSON.stringify([s.locks, s.sealed && s.sealed.map(x=>x&&(x.count!=null?x.count:x)), s.crates && s.crates.map(c=>[c.kind,c.count,c.hp]), (s.keys||[]).map(k=>k&&k.got), s.key&&s.key.got]);
  }
  function tapState(s,c){ const Lo=L(); const n=Lo.cloneState(s); const r=Lo.tap(n,c); if(!r.ok) return null; if(r.lose&&!r.win) return null; return n; }
  // Supervisor method: count distinct winning tap sequences, merging moves that reach the identical successor state.
  // canon: additionally drop a tap that is independent of the previous tap and has a lower column index.
  function countSolutions(lv,opts){
    opts=opts||{}; const Lo=L(); const cap=opts.cap||100000; const nodeCap=opts.nodes||200000; const canon=!!opts.canon;
    const start=Lo.fresh(lv,5); Lo.resolve(start); const memo=new Map(); let nodes=0, capped=false, partial=false;
    function dfs(s,prev,prevState,k0){
      if(cells(s.grid)===0) return 1;
      const k=(k0||fullKey(s))+(canon?'|'+prev+':'+(prevState?sig(prevState):''):'');
      if(memo.has(k)) return memo.get(k);
      if(nodes>=nodeCap){ partial=true; return 0; }
      nodes++; let total=0; const seen=new Set();
      for(const c of moves(s)){
        const n=tapState(s,c); if(!n) continue;
        const won=cells(n.grid)===0; const kk=won?'WIN':fullKey(n);
        if(seen.has(kk)) continue; seen.add(kk);
        if(canon&&prev>=0&&c<prev&&prevState&&Lo.canPlaceColumn(prevState,c)){
          const a1=tapState(prevState,c);
          if(a1&&cells(a1.grid)>0&&Lo.canPlaceColumn(a1,prev)){ const a2=tapState(a1,prev);
            if(a2&&(won?cells(a2.grid)===0:(sig(a2)===sig(n)&&fullKey(a2)===kk))) continue; }
        }
        total+=won?1:dfs(n,c,s,kk);
        if(total>=cap){ capped=true; break; }
        if(partial) break;
      }
      if(!partial) memo.set(k,total);
      return total;
    }
    const count=dfs(start,-1,null);
    return {count:count,capped:capped,partial:partial,nodes:nodes};
  }
  // ---- v25.11.12 key strategic decisions ----
  // A strategic choice is the pair of colours (regions) opened over the next two taps.
  // Opening the same two colours in either order, or from different columns, is one choice.
  // Choices that end in the same position are merged.
  function openColor(s,c){ const Lo=L(); const lc=Lo.linkedCols(s,c); return (lc.length>1?lc:[c]).map(x=>s.columns[x][0].c).sort((a,b)=>a-b).join('+'); }
  function planSet(s,ref){
    const Lo=L(); const res=new Map();
    const add=(k,st,isr)=>{ let g=res.get(k); if(!g){ g={m:[],ref:false}; res.set(k,g); } if(isr) g.ref=true; if(st) g.m.push(st); };
    for(const a of moves(s)){
      const ca=openColor(s,a); const n=Lo.cloneState(s); const r=step(n,a);
      if(r<0){ add(ca,null,false); continue; }
      if(r>0){ add(ca,n,true); continue; }
      for(const b of moves(n)){
        const cb=openColor(n,b); const k=ca<cb?ca+','+cb:cb+','+ca;
        const m=Lo.cloneState(n); const r2=step(m,b);
        add(k,r2<0?null:m,!!ref&&ref[0]===a&&ref[1]===b);
      }
    }
    const seen=new Map(); const plans=[]; let dead=0;
    for(const g of res.values()){
      if(!g.m.length){ dead++; continue; }
      g.m.sort((x,y)=>solverValue(x)-solverValue(y));
      const sk=sig(g.m[0]); const q=seen.get(sk);
      if(q){ if(g.ref) q.ref=true; continue; }
      seen.set(sk,g); plans.push(g);
    }
    return {plans:plans,dead:dead};
  }
  function decisionAt(s,ref,budget){
    const ps=planSet(s,ref); let win=0,lose=ps.dead;
    for(const p of ps.plans){
      if(p.ref||p.m.slice(0,2).some(st=>cells(st.grid)===0||canWin(st,budget))) win++; else lose++;
    }
    return {win:win,lose:lose};
  }
  function medianDecision(a){ if(!a.length) return null; const b=a.slice().sort((x,y)=>x.win-y.win||y.lose-x.lose||x.i-y.i); return b[Math.floor((b.length-1)/2)]; }
  function tierOf(lv){
    if(lv.pace==='super') return {name:'super',phases:[0,1,2],lo:1,hi:2};
    if(lv.pace==='hard') return {name:'hard',phases:[0,1],lo:2,hi:3};
    if(lv.pace==='easy'||lv.id<4) return null;
    return {name:'normal',phases:null,lo:3,hi:5};
  }
  function keyDecisions(lv,opts){
    opts=opts||{}; const Lo=L(); const budget=opts.budget||200; const stride=opts.stride||1;
    const s=Lo.fresh(lv,5); Lo.resolve(s); const N=lv.solution.length; const all=[];
    const lead=(st,c)=>{ const lc=Lo.linkedCols(st,c); if(lc.length<2) return c; const m=moves(st).find(x=>lc.indexOf(x)>=0); return m==null?c:m; };
    for(let i=0;i<N-1;i++){
      if(i%stride===0&&moves(s).length>=2){
        const a=lead(s,lv.solution[i]); const t=Lo.cloneState(s); step(t,a);
        const b=lead(t,lv.solution[i+1]);
        const dd=decisionAt(s,[a,b],budget);
        if(dd.lose>0&&dd.win>0){ dd.i=i; dd.ph=Math.min(2,Math.floor(i*3/N)); all.push(dd); }
      }
      if(step(s,lv.solution[i])!==0) break;
    }
    const tier=tierOf(lv)||{name:'easy',phases:null,lo:0,hi:99};
    if(tier.name==='easy') return {tier:'easy',points:[],widths:[],routes:0,ok:true,pen:0,n:all.length};
    const pts=tier.phases?tier.phases.map(p=>medianDecision(all.filter(x=>x.ph===p))):[medianDecision(all)];
    const widths=pts.map(p=>p?p.win:0);
    const okT=pts.every(p=>p&&p.win>=tier.lo&&p.win<=tier.hi);
    let pen=0; for(const w of widths) pen+=w===0?4:(w<tier.lo?tier.lo-w:(w>tier.hi?w-tier.hi:0));
    return {tier:tier.name,points:pts.map(p=>p?{i:p.i,win:p.win,lose:p.lose}:null),widths:widths,routes:widths.reduce((x,y)=>x*Math.max(1,y),1),ok:okT,pen:pen,n:all.length};
  }
  // Thinking player: plans ahead with a solver and must actually clear the board.
  function thinkWins(lv,seed){ const Lo=L(); const s=Lo.fresh(lv,5); Lo.resolve(s); const p=Lo.findSolution(s,{ms:20000,seed:seed||7}); return !!p&&Lo.replay(Object.assign({},lv,{solution:p})).ok; }
  // ---- v25.11.12 skilled first-try player (streak / keep-streak ad model) ----
  // A careful human player looks H=3 taps ahead (finite-horizon beam search of width W=5),
  // avoids branches that clog within 3 taps, and evaluates surviving states with solverValue + human judgement noise.
  // Unlike full-board DFS, horizon H=3 is independent of total box count and never degenerates into 1-step greedy.
  // skillFail = share of first tries that end in a stall (a stall = the player would need a keep-streak ad).
  function skillPlan(s,H,W,rnd,noise){
    const Lo=L(); let frontier=[];
    for(const m of moves(s)){
      const t=Lo.cloneState(s); const r=step(t,m);
      if(r===1) return m; if(r<0) continue;
      frontier.push({m0:m,s:t,v:solverValue(t)+rnd()*noise});
    }
    if(!frontier.length) return null;
    frontier.sort((a,b)=>a.v-b.v); frontier=frontier.slice(0,W);
    for(let dep=1;dep<H;dep++){
      const next=[]; const seen=new Set();
      for(const f of frontier){
        for(const m of moves(f.s)){
          const t=Lo.cloneState(f.s); const r=step(t,m);
          if(r===1) return f.m0; if(r<0) continue;
          const k=sig(t); if(seen.has(k)) continue; seen.add(k);
          next.push({m0:f.m0,s:t,v:solverValue(t)+rnd()*noise});
        }
      }
      if(!next.length) break;
      next.sort((a,b)=>a.v-b.v); frontier=next.slice(0,W);
    }
    return frontier[0].m0;
  }
  function skillPlay(lv,H,rnd,noise,W){
    const Lo=L(); const s=Lo.fresh(lv,5); Lo.resolve(s); W=W||5;
    for(let i=0;i<300;i++){
      if(cells(s.grid)===0) return true;
      const m=skillPlan(s,H,W,rnd,noise);
      if(m==null) return false;
      const r=step(s,m); if(r===1) return true; if(r<0) return false;
    }
    return cells(s.grid)===0;
  }
  function skillFail(lv,opts){ opts=opts||{}; const H=opts.H||3, W=opts.W||5, N=opts.N||16, noise=opts.noise==null?32:opts.noise;
    const rnd=mulberry(opts.seed==null?lv.id*7+1:opts.seed); let w=0; for(let i=0;i<N;i++) if(skillPlay(lv,H,rnd,noise,W)) w++; return 1-w/N; }
  // Target first-try stall bands per tier (Claire 2026-12-30 19:29: stalls belong on hard and ending-0 super levels).
  function skillBand(lv){ if(lv.id<4) return [0,0.05]; if(lv.pace==='super') return [0.45,0.9]; if(lv.pace==='hard') return [0.35,0.8]; if(lv.pace==='easy') return [0,0.1]; return [0,0.15]; }
  // Streak economics over consecutive levels from per-level stall probabilities (one keep-streak ad per stall).
  function streakStats(fails){
    let windows=0,ads=0,zero=0,maxAds=0,maxZero=0;
    for(let i=0;i+6<fails.length;i++){ const w=fails.slice(i,i+7); let a=0,z=1; for(const p of w){a+=p;z*=1-p;} ads+=a; zero+=z; windows++; if(a>maxAds) maxAds=a; if(z>maxZero) maxZero=z; }
    let wins=0,stalls=0,adj=0; for(let i=0;i<fails.length;i++){ wins+=1-fails[i]; stalls+=fails[i]; if(i&&fails[i]>=0.5&&fails[i-1]>=0.5) adj++; }
    return {windows:windows,adsPer7:ads/windows,zeroAdShare:zero/windows,maxAdsPer7:maxAds,maxZeroAdShare:maxZero,runBetweenStalls:wins/Math.max(1e-9,stalls),adjacentStalls:adj};
  }
  function cadenceFor(id){
    if(id<=2) return 'easy';
    if(id<=4) return 'normal';
    const d=id%10;
    if(id===10) return 'hard'; // Claire 2026-12-31 23:09: no super-hard before Lv.20
    if(d===0) return 'super';
    if(d===1||d===5) return 'easy';
    if(id>=31&&(d===3||d===8)) return 'hard';
    if(id<31&&id>=13&&d===8) return 'hard';
    return 'normal';
  }
  function limitFor(lv){ if(lv.id===4) return 0.2; if(lv.pace==='easy') return 0.30; if(lv.pace==='super') return 0.02; if(lv.pace==='hard') return 0.05; return 0.10; }
  return {skillFail:skillFail,skillPlay:skillPlay,skillBand:skillBand,streakStats:streakStats,keyDecisions:keyDecisions,tierOf:tierOf,thinkWins:thinkWins,cadenceFor:cadenceFor,solverPath:solverPath,openingPaths:openingPaths,multiPath:multiPath,countSolutions:countSolutions,rateFrom:rateFrom,mergeSeq:mergeSeq,casualRate:casualRate,canWin:canWin,strategies:strategies,trapPhases:trapPhases,attachLocks:attachLocks,mapSteps:mapSteps,linkAt:linkAt,linkStats:linkStats,addLinks:addLinks,addHidden:addHidden,limitFor:limitFor,endlessCandidate:endlessCandidate,tuneEndless:tuneEndless,encodeQueue:encodeQueue,decodeQueue:decodeQueue,easeScore:easeScore,pityLadder:pityLadder,buildPity:buildPity,solvePath:solvePath,withPath:withPath,applySwap:applySwap,simLinked:simLinked,planLinks:planLinks,mkLinked:mkLinked,linkedValid:linkedValid,linkedCandidate:linkedCandidate,wavesOf:wavesOf,sig:sig,
    mulberry:mulberry,occ:occ,cells:cells,probe:probe,feed:feed,reach:reach,moves:moves,step:step,randomOut:randomOut,prefixState:prefixState,rate:rate,worst:worst,
    gateCands:gateCands,buildGate:buildGate,buildSingle:buildSingle,buildChain:buildChain,optimize:optimize,mk:mk,candidate:candidate,search:search,refine:refine,prot:prot};
});
