'use strict';
(()=>{
  const panel=$('tools'), editor=$('json'),file=$('logFile'),status=$('logStatus');
  let ticket=0;
  const message=(text,bad=false)=>{
    status.textContent=text;
    status.classList.toggle('bad',bad);
  };
  $('dev').onclick=()=>{
    // Preserve the running/paused flag. No frame advances while editing.
    if(timer)clearTimeout(timer);
    $('logInfo').textContent=active.map(specLabel).join(' vs ')+' · '+log.seed+' / '+log.hash;
    message('The duel is held while this panel is open. Valid logs load paused on order 1. Close to return without changes.');
    panel.showModal();panel.scrollTop=0;
  };
  panel.onclose=()=>{
    ticket++;
    if(timer)timer=setTimeout(advance,delay());
  };
  $('dismiss').onclick=()=>panel.close();
  editor.oninput=()=>{ticket++;message('Draft only. Verify this log before loading it.')};
  $('clearLog').onclick=()=>{ticket++;editor.value='';message('Text cleared. The loaded duel is unchanged.')};
  $('exportLog').onclick=()=>{
    ticket++;
    editor.value=DuelLog.exportJSON(log);
    editor.focus();editor.select();
    message('Full log selected · 60 reveals · '+log.hash+'. Copy it or use Save file.');
  };
  $('download').onclick=()=>{
    const blob=new Blob([DuelLog.exportJSON(log)],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const anchor=document.createElement('a');
    anchor.href=url;anchor.download='BotArena-'+log.seed+'-'+log.hash+'.json';
    anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
    message('Export requested for the loaded duel · '+log.hash);
  };
  $('openFile').onclick=()=>{file.value='';file.click()};
  file.onchange=async()=>{
    const selected=file.files[0];
    if(!selected)return;
    const current=++ticket;
    if(selected.size>DuelLog.limit)return message('File exceeds 256 KiB. Current duel unchanged.',true);
    try{
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await selected.arrayBuffer());
      if(current!==ticket||!panel.open)return;
      editor.value=text;
      message('File ready. Verify & load will check every order.');
    }catch{
      if(current===ticket)message('Cannot read this file as UTF-8 JSON. Current duel unchanged.',true);
    }
  };
  $('importLog').onclick=()=>{
    ticket++;
    let candidate;
    try{candidate=DuelLog.importJSON(editor.value)}
    catch(error){message(error.message+'. Current duel unchanged.',true);return}
    pause();
    panel.close();
    loadDuel(candidate.match,candidate.specs,0,false);
  };
})();
