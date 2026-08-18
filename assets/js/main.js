async function loadSongs(){
  const el = document.getElementById('songs');
  try{
    // First try embedded JSON (works when opened via file://)
    const embedded = document.getElementById('songs-data');
    let data;
    if(embedded){
      data = JSON.parse(embedded.textContent);
    } else {
      const res = await fetch('songs.json');
      if(!res.ok) throw new Error('songs.json not found');
      data = await res.json();
    }
    el.innerHTML = '';
    data.songs.forEach(s => {
      const card = document.createElement('div');
      card.className = 'song-card';
      card.innerHTML = `
        <a href="song.html?s=${encodeURIComponent(s.id)}">
          <div class="song-title">${s.title}</div>
          <div class="song-meta">Folder: ${s.id}</div>
        </a>`;
      el.appendChild(card);
    });
  }catch(err){
    el.innerHTML = `<div class="loading">No songs.json found. Create a <code>songs.json</code> or add folders under <code>media/</code>.</div>`;
  }
}

document.addEventListener('DOMContentLoaded', ()=>{
  loadSongs();
});
