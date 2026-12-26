
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{let f=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;document.querySelectorAll('.project').forEach(p=>{p.hidden=f!=='all'&&!p.dataset.category.split(' ').includes(f);if(!p.hidden)count++});document.getElementById('project-count').textContent=count+(count===1?' project':' projects')}));

// Ensure each card remains visually unique even if preview loading fails.
const fallbackImage = img => { if (img.dataset.fallback && img.getAttribute("src") !== img.dataset.fallback) img.src = img.dataset.fallback; };
document.querySelectorAll("img[data-fallback]").forEach(img => { img.addEventListener("error", () => fallbackImage(img), {once:true}); if(img.complete && !img.naturalWidth) fallbackImage(img); });
