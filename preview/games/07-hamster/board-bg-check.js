'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');

function run(gameDir){
  gameDir=path.resolve(gameDir||__dirname);
  const D=require(path.join(__dirname,'displayed-colors-check.js')).helpers;
  const css=fs.readFileSync(path.join(gameDir,'game.css'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
  const rule=css.match(/#ham-board\s*>\s*\.ham-cell\.is-ghost\s*,\s*#ham-board\s*>\s*\.ham-cell\.is-gone\s*\{([^}]*)\}/);
  assert(rule,'board empty-cell background rule missing');
  const m=rule[1].match(/(?:^|;)\s*background\s*:\s*(#[0-9a-f]{6})\s*!important\s*;/i);
  assert(m,'board empty-cell background must be a solid color');
  const bg=m[1].toUpperCase();
  assert.equal(bg,'#C9C6C2','approved board empty-cell background');

  for(const file of fs.readdirSync(gameDir).filter(f=>f.endsWith('.css'))){
    const text=fs.readFileSync(path.join(gameDir,file),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
    for(const x of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
      const sel=x[1].trim(),body=x[2];
      if(sel.includes('is-ghost')||sel.includes('is-gone')){
        if(/(^|;)\s*background(?:-color|-image)?\s*:/.test(body) && sel.includes('ham-cell') && x[0].trim()!==rule[0].trim()){
          assert(['.ham-cell.is-gone','.ham-cell.is-ghost'].includes(sel),'unexpected cleared-cell background rule: '+sel);
          assert(/background:\s*transparent(?:\s*!important)?\s*;/.test(body),'cleared-cell override: '+sel);
        }
      }
      if(body.toUpperCase().includes('#C9C6C2')) assert(file==='game.css'&&x[0].trim()===rule[0].trim(),'board gray used outside cleared board cells: '+sel);
    }
  }
  let ink=null;
  for(const x of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
    if(x[1].trim()!=='body.ham-page')continue;
    const c=x[2].match(/(?:^|[;\s])color\s*:\s*(#[0-9a-f]{6})/i);
    if(c)ink=c[1];
  }
  assert(ink,'inherited board text color missing');
  const textContrast=D.contrast(bg,ink);
  assert(textContrast>=4.5,'board text contrast '+textContrast);

  const display=D.displayedColorReader(gameDir);
  const E=require(path.join(gameDir,'endless.js'));
  const levels=require(path.join(gameDir,'levels.js')).filter(l=>l.id>=1&&l.id<=200)
    .concat(D.ENDLESS.map(id=>(E.getLevel||E.makeLevel)(id)).filter(Boolean));
  assert.equal(levels.length,217,'expected 217 levels');
  const colorMatch=fs.readFileSync(path.join(gameDir,'game.js'),'utf8').match(/3\s*:\s*\{\s*name\s*:\s*'[^']+'\s*,\s*hex\s*:\s*'(#[0-9a-f]{6})'/i);
  assert(colorMatch,'default white food color missing');
  const defaultWhites=[colorMatch[1].toUpperCase(),'#FFFFFF'];
  const report={levels:levels.length,background:bg,minWhite:Infinity,white:null,minFood:Infinity,food:null,ink:ink.toUpperCase(),textContrast};
  for(const lv of levels){
    for(const c of D.usedColors(lv)){
      if(!lv.palette||!lv.palette[c])continue;
      const shown=display(lv.palette[c]).toUpperCase();
      const d=D.dist(bg,shown);
      const lab=D.lab(shown);
      if(lab[0]>=90&&Math.hypot(lab[1],lab[2])<=12){
        if(d<report.minWhite){report.minWhite=d;report.white={level:lv.id,color:shown};}
        assert(d>=10,'Lv.'+lv.id+' board background vs white '+shown+': ΔE2000 '+d.toFixed(2)+' < 10');
      } else {
        if(d<report.minFood){report.minFood=d;report.food={level:lv.id,color:shown};}
        assert(d>=22,'Lv.'+lv.id+' board background vs '+shown+': ΔE2000 '+d.toFixed(2)+' < 22');
      }
    }
    for(const white of defaultWhites){
      const d=D.dist(bg,white);
      if(d<report.minWhite){report.minWhite=d;report.white={level:lv.id,color:white};}
      assert(d>=10,'Lv.'+lv.id+' board background vs white '+white+': ΔE2000 '+d.toFixed(2)+' < 10');
    }
  }
  report.minWhite=+report.minWhite.toFixed(2);
  report.minFood=+report.minFood.toFixed(2);
  report.textContrast=+report.textContrast.toFixed(2);
  return report;
}
module.exports={run};
if(require.main===module){
  try{console.log(JSON.stringify(run(process.argv[2])));}
  catch(e){console.error(e.message);process.exit(1);}
}
