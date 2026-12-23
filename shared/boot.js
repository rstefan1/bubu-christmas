// Run before module parsing so older browsers can also display the help screen.
(function(){
  var entry=document.currentScript.dataset.entry;
  var menu=document.getElementById('winter');
  var preview=/(?:^|[?&])test=webgl2(?:&|$)/.test(location.search);

  function winter(){
    var script=document.createElement('script');
    script.src='./shared/winter.js?v=20261223-5';
    document.body.appendChild(script);
  }

  function help(){
    document.title='Bubu are nevoie de puțin ajutor!';
    var style=document.createElement('link');
    style.rel='stylesheet';
    style.href='./shared/help.css?v=20261223-5';
    document.head.appendChild(style);
    document.body.className='help';
    document.body.innerHTML=[
      '<canvas id="winter" aria-hidden="true"></canvas>',
      '<main><img src="./assets/bubu.png" width="144" height="144" alt="">',
      '<h1>Bubu are nevoie de puțin ajutor!</h1>',
      '<p>Mi-ar plăcea tare mult să ne jucăm împreună, dar pe acest dispozitiv nu reușesc să pornesc aventura.</p>',
      '<p>Mă ajuți să ajung în lumea Crăciunului?</p>',
      '<ul><li>Încearcă să deschizi jocul în Chrome, Firefox sau Safari.</li>',
      '<li>Roagă un adult să verifice dacă browserul este actualizat.</li>',
      '<li>Sau încearcă de pe alt telefon, de pe o tabletă ori de pe un calculator.</li></ul>',
      '<p>Te aștept cu drag! ♥</p>',
      '<button type="button">Încearcă din nou</button>',
      '<details><summary>Informații tehnice pentru adulți</summary>',
      '<p>Jocul are nevoie de WebGL 2. Verificați dacă accelerarea grafică este activată în browser și dacă dispozitivul acceptă WebGL 2.</p></details></main>'
    ].join('');
    document.querySelector('button').onclick=function(){
      if(!preview)return location.reload();
      var url=new URL(location.href);
      url.searchParams.delete('test');
      location.replace(url.href);
    };
    winter();
  }

  // The game and wardrobe keep the actual context. Only the menu needs a probe.
  window.bubuContext=function(canvas,options){
    var gl;
    try{gl=canvas.getContext('webgl2',options)}catch(e){}
    if(!gl)help();
    return gl;
  };
  if(preview || !window.WebGL2RenderingContext)return help();
  if(menu){
    var probe=window.bubuContext(document.createElement('canvas'));
    if(!probe)return;
    var extension=probe.getExtension('WEBGL_lose_context');
    if(extension)extension.loseContext();
    winter();
  }
  var script=document.createElement('script');
  script.type='module';
  script.src=entry;
  document.body.appendChild(script);
})();
