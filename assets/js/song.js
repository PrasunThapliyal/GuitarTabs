function qs(name){
  const params = new URLSearchParams(location.search);
  return params.get(name);
}

function checkImage(url){
  return new Promise(resolve=>{
    const img = new Image();
    img.onload = ()=>resolve(true);
    img.onerror = ()=>resolve(false);
    img.src = url + (url.includes('?') ? '&' : '?') + 'cachebust=' + Date.now();
  });
}

function padNumber(n, digits=2){
  return String(n).padStart(digits,'0');
}

async function collectGalleries(songId){
  const galleries = [];
  const maxGalleries = 20;
  const maxImagesPerGallery = 60;
  const exts = ['.png','.jpg','.jpeg','.webp','.svg'];
  for(let g=1; g<=maxGalleries; g++){
    const galleryName = 'Gallery' + padNumber(g);
    const base = `media/${songId}/${galleryName}/`;
    const images = [];
    // check primary file across extensions
    let primaryFound = null;
    for(const e of exts){
      const p = base + 'Tabs' + e;
      // eslint-disable-next-line no-await-in-loop
      if(await checkImage(p)){
        primaryFound = p; break;
      }
    }
    if(!primaryFound){
      if(g===1) continue; // skip empty first gallery
      break; // stop scanning further galleries
    }
    images.push(primaryFound);
    for(let i=1;i<maxImagesPerGallery;i++){
      let found = null;
      for(const e of exts){
        const path = base + `Tabs (${i})` + e;
        // eslint-disable-next-line no-await-in-loop
        if(await checkImage(path)){ found = path; break; }
      }
      if(found) images.push(found);
      else break;
    }
    if(images.length) galleries.push({name:galleryName,images});
  }
  return galleries;
}

let masterImages = [];
let currentIndex = -1;

function createGalleryElement(gallery, startIndex){
  const div = document.createElement('div');
  div.className = 'gallery';
  const sep = document.createElement('div');
  sep.className = 'gallery-sep';
  sep.innerHTML = `<span>${gallery.name}</span>`;
  const title = document.createElement('h3');
  title.textContent = `${gallery.name}`;
  const thumbs = document.createElement('div');
  thumbs.className = 'thumbs';
  gallery.images.forEach((src,i)=>{
    const idx = startIndex + i;
    const t = document.createElement('div');
    t.className = 'thumb';
    t.innerHTML = `<img src="${src}" alt="${gallery.name} - ${i+1}" loading="lazy">`;
    t.addEventListener('click',()=>openLightboxByIndex(idx));
    thumbs.appendChild(t);
  });
  div.appendChild(title);
  div.appendChild(sep);
  div.appendChild(thumbs);
  return div;
}

function openLightboxByIndex(index){
  if(index < 0 || index >= masterImages.length) return;
  currentIndex = index;
  const item = masterImages[currentIndex];
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const cap = document.getElementById('lb-caption');
  img.src = item.src;
  cap.textContent = item.caption || '';
  lb.setAttribute('aria-hidden','false');
}

function openLightbox(src, caption){
  // legacy helper: try to find matching index
  const idx = masterImages.findIndex(m=>m.src===src);
  if(idx>=0) return openLightboxByIndex(idx);
  // fallback
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const cap = document.getElementById('lb-caption');
  img.src = src;
  cap.textContent = caption || '';
  lb.setAttribute('aria-hidden','false');
}

function closeLightbox(){
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  img.src='';
  lb.setAttribute('aria-hidden','true');
}

function showPrev(){
  if(currentIndex>0) openLightboxByIndex(currentIndex-1);
}
function showNext(){
  if(currentIndex+1<masterImages.length) openLightboxByIndex(currentIndex+1);
}

document.addEventListener('DOMContentLoaded', async ()=>{
  const songId = qs('s');
  const titleEl = document.getElementById('song-title');
  const container = document.getElementById('galleries');
  const lbClose = document.getElementById('lb-close');
  lbClose.addEventListener('click',closeLightbox);
  document.getElementById('lightbox').addEventListener('click',(e)=>{if(e.target.id==='lightbox')closeLightbox();});

  if(!songId){
    titleEl.textContent = 'No song specified';
    container.innerHTML = '<div class="loading">Open from the index page.</div>';
    return;
  }
  titleEl.textContent = decodeURIComponent(songId.replaceAll('%20',' '));
  container.innerHTML = `<div class="loading">Discovering galleries for <strong>${songId}</strong>…</div>`;
  const galleries = await collectGalleries(songId);
  if(!galleries.length){
    container.innerHTML = `<div class="loading">No galleries found. Ensure files exist under <code>media/${songId}/Gallery01/</code></div>`;
    return;
  }
  container.innerHTML = '';
  // build masterImages list and render galleries with correct indexes
  masterImages = [];
  galleries.forEach(g=>{
    g.images.forEach((src,i)=>{
      masterImages.push({src,caption:`${g.name} — ${i+1}`});
    });
  });
  let cursor = 0;
  galleries.forEach((g,i)=>{
    const el = createGalleryElement(g,cursor);
    container.appendChild(el);
    cursor += g.images.length;
  });

  // wire up lightbox navigation
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  lbPrev.addEventListener('click', (e)=>{ e.stopPropagation(); showPrev(); });
  lbNext.addEventListener('click', (e)=>{ e.stopPropagation(); showNext(); });
  document.getElementById('lb-img').addEventListener('click', ()=>{ showNext(); });
  document.addEventListener('keydown', (e)=>{
    if(document.getElementById('lightbox').getAttribute('aria-hidden') === 'false'){
      if(e.key === 'ArrowLeft') showPrev();
      if(e.key === 'ArrowRight') showNext();
      if(e.key === 'Escape') closeLightbox();
    }
  });
});
