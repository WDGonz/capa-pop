/* Aplica el tema guardado antes de pintar la página (evita el parpadeo) */
{let m;try{m=localStorage.getItem('capapop-mode')}catch(e){}const r=document.documentElement;if(!m)m=(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');r.dataset.mode=m==='dark'?'dark':'light'}
