(async()=>{
  const P=Productions, $=id=>document.getElementById(id);
  const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  const routes=(id,view)=>'index.html?production='+id+(view?'&vue='+view:'');
  const videos=format=>['no','reportage'].includes(format);
  const assets=await P.list('assets');
  const style=make('style',`
  body{background:#08101e;color:#f4f7fc}
  header{position:fixed;inset:0 auto 0 0;width:212px;background:#0f1b2e;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;padding:28px 15px;border-right:1px solid #223451}
  header strong{padding:0 10px 18px}header strong span{color:#ffce46}
  header button{text-align:left;background:none;border-color:transparent;font-size:14px}
  main{margin-left:212px;max-width:1500px;padding:28px 3vw}
  h1{font-size:25px;margin:0 0 18px}h2{font-size:19px}
  .metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:26px}
  .metrics button{display:grid;gap:6px;text-align:left;color:#bdcbe0;font-size:13px}
  .metrics b{font-size:24px;color:#fff}
  article,.formats button,.metrics button,input{background:#0f1b2e;border:1px solid #243650;border-radius:10px}
  .metrics [aria-pressed=true],button:hover{border-color:#ffce46;background:#1e314d}
  #cards,#assets{grid-template-columns:repeat(auto-fill,minmax(min(100%,235px),1fr));gap:14px}
  article{overflow-wrap:anywhere;padding:12px}article h2{font-size:16px}
  article p{font-size:13px;color:#bccbe1}article a{display:block;margin:10px 0}
  article button{font-size:13px;padding:7px}
  main [hidden]{display:none!important}
  #filter{width:min(100%,430px);margin-bottom:16px}
  #media summary{font-size:22px}#media input{max-width:100%}
  @media(max-width:960px){header{position:static;width:auto;flex-direction:row;gap:4px;padding:10px;align-items:center}header strong{font-size:18px;padding:5px}header button{padding:8px;font-size:13px}main{margin:0;padding:16px}.formats,.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.formats button{font-size:13px;overflow-wrap:anywhere}.metrics button{padding:10px}.formats img{width:36px}}
  `);
  document.head.append(style);
  const header=document.querySelector('header');
  header.innerHTML='<strong>TV<span>+</span> Studio</strong>';
  const counts=make('div','');counts.className='metrics';$('models').before(counts);
  const search=make('input','');search.id='filter';search.type='search';search.placeholder='Rechercher un sujet ou un format';search.setAttribute('aria-label',search.placeholder);$('cards').before(search);
  const empty=make('p','Aucune production pour cette recherche.');$('cards').after(empty);
  const entries=[];
  let filter='',view='Productions';
  const tabs=['Productions','Médiathèque','Studio vidéo'];
  const labels=['En cours','Prêtes à publier','Publiées','Médias locaux'];
  function phase(row){
    const states=[row.posterStatus,row.videoStatus].filter(Boolean);
    return states.includes('Exporté')?1:states.length&&states.every(x=>x==='Publié')?2:0;
  }
  function refresh(){
    const media=view===tabs[1],video=view===tabs[2];
    $('media').hidden=!media;$('media').open=media;
    $('models').hidden=media;$('projects').hidden=media;
    [...header.querySelectorAll('button')].forEach(b=>b.setAttribute('aria-current',b.textContent===view?'page':'false'));
    for(const b of $('modelCards').children)b.hidden=video&&!videos(b.dataset.format);
    const visible=entries.filter(({row})=>!video||videos(row.format)||row.videoAsset||row.videoStatus||row.view==='video');
    [...counts.children].forEach((b,i)=>{
      b.firstChild.textContent=i===3?$('assets').children.length:visible.filter(x=>phase(x.row)===i).length;
      b.setAttribute('aria-pressed',String(i===3?media:!media&&filter===labels[i]));
    });
    const query=search.value.trim().toLowerCase();
    for(const item of entries)item.el.hidden=!visible.includes(item)||(filter&&labels[phase(item.row)]!==filter)||!(item.row.subject+' '+P.formats[item.row.format]).toLowerCase().includes(query);
    empty.hidden=!entries.length||entries.some(x=>!x.el.hidden);
  }
  function switchView(next){view=next;filter='';refresh();}
  for(const tab of tabs){const b=make('button',tab);b.onclick=()=>switchView(tab);header.append(b);}
  const create=make('button','+ Nouvelle production');create.className='primary';create.onclick=()=>{switchView(tabs[0]);$('models').scrollIntoView();$('modelCards').firstElementChild.focus();};header.append(create);
  labels.forEach((label,i)=>{
    const b=make('button',label);b.prepend(make('b','0'));
    b.onclick=()=>{if(i===3)return switchView(tabs[1]);if(view===tabs[1])view=tabs[0];filter=filter===label?'':label;refresh();$('projects').scrollIntoView();};counts.append(b);
  });
  search.oninput=refresh;
  let selectedAsset=null,opening=false;
  async function start(format){
    if(opening)return;
    opening=true;
    try{
      const id=crypto.randomUUID();
      const view=videos(format)||selectedAsset?.file.type.startsWith('video/')?'video':'poster';
      await P.put('projects',{id,subject:'',autoTitle:true,format,assetId:selectedAsset?.id||'',view,updated:Date.now()});
      location.href=routes(id,view);
    }catch(error){opening=false;P.report(error);}
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  function card(parent,title,description){
    const el=document.createElement('article');el.append(make('h2',title),make('p',description));parent.append(el);return el;
  }
  function link(el,label,href){const a=make('a',label);a.href=href;el.append(a);return a;}
  function preview(el,asset){
    if(!asset)return;
    const media=document.createElement(asset.file.type.startsWith('video/')?'video':'img');
    media.src=URL.createObjectURL(asset.file);media.alt='';media.preload='metadata';el.prepend(media);
  }
  for(const [format,label] of Object.entries(P.formats)){
    const use=make('button',label);use.dataset.format=format;
    const image=new Image();image.src='modeles/'+format+'.webp';image.alt='';use.prepend(image);
    use.onclick=()=>start(format);$('modelCards').append(use);
  }
  function addAsset(asset){
    const el=card($('assets'),asset.name,asset.file.type.startsWith('video/')?'Vidéo':'Image');preview(el,asset);
    const use=make('button','Utiliser ce média');use.onclick=()=>{switchView(tabs[0]);selectedAsset=asset;$('selection').hidden=false;$('selection').querySelector('span').textContent=asset.name;$('modelCards').querySelector('button').focus();$('models').scrollIntoView();};el.append(use);
  }
  assets.forEach(addAsset);
  $('upload').onchange=async e=>{try{for(const file of e.target.files){const id=await P.asset(file);addAsset({id,name:file.name,file});}}catch(err){P.report(err);}finally{refresh();e.target.value='';}};
  const projects=(await P.list('projects')).sort((a,b)=>b.updated-a.updated);
  if(!projects.length)$('cards').append(make('p','Créez votre première production pour retrouver ici ses créations.'));
  for(const row of projects){
    const el=card($('cards'),row.subject||'Sans titre',P.formats[row.format]+' · '+new Date(row.updated).toLocaleString('fr-FR'));
    entries.push({row,el});
    const image=assets.find(a=>a.id===row.assetId||a.id===row.videoAsset);
    if(image)preview(el,image);else {const thumbnail=new Image();thumbnail.src='modeles/'+row.format+'.webp';thumbnail.alt='Modèle '+P.formats[row.format];el.prepend(thumbnail);}
    if(row.captionStatus)el.append(make('p','Légende · '+row.captionStatus));
    link(el,'Reprendre',routes(row.id,row.view));
    for(const [kind,label] of [['poster','Affiche'],['video','Vidéo']]){
      if(!row[kind+'Status'])continue;
      const status=make('p',label+' · '+row[kind+'Status']);el.append(status);
      if(row[kind+'Status']!=='Publié'){
        const done=make('button','Confirmer la publication');done.onclick=async()=>{try{await P.patch(row.id,{[kind+'Status']:'Publié'});status.textContent=label+' · Publié';row[kind+'Status']='Publié';done.remove();refresh();}catch(err){P.report(err);}};el.append(done);
      }
      const download=make('button',label+' · Télécharger');download.onclick=async()=>{try{const out=await P.get('exports',row.id+'-'+kind);const a=document.createElement('a');a.href=URL.createObjectURL(out.blob);a.download=out.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);}catch(err){P.report(err);}};el.append(download);
    }
  }
  refresh();
  $('clearAsset').onclick=()=>{selectedAsset=null;$('selection').hidden=true;};
})().catch(Productions.report);
