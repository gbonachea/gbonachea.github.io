(() => {
  const files = ['1.jpg', '2.jpg', '3.jpg', '5.jpg', '7.jpg'];
  const key = 'stellar:lastWallpaper';
  let previous;
  try { previous = sessionStorage.getItem(key); } catch {}
  const choices = files.filter(file => file !== previous);
  const file = choices[Math.floor(Math.random() * choices.length)] || files[0];
  // En móviles y pantallas táctiles se usa la versión ligera (carpeta m/)
  const light = matchMedia('(max-width: 850px), (pointer: coarse)').matches;
  const base = light ? 'gbonache/picture/fondos/m/' : 'gbonache/picture/fondos/';
  const image = new Image();
  image.alt = '';
  image.decoding = 'async';
  const show = () => {
    document.querySelector('.wallpaper').replaceChildren(image);
    try { sessionStorage.setItem(key, file); } catch {}
  };
  image.onload = show;
  // Si la versión ligera no existe, se intenta con el original
  image.onerror = () => {
    if (light && !image.dataset.retry) { image.dataset.retry = '1'; image.src = `gbonache/picture/fondos/${file}`; }
  };
  image.src = base + file;
})();
