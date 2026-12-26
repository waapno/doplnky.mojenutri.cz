// Leave directory URLs clean on the server and keep the HTML files usable offline.
if (location.protocol !== 'file:') {
  document.querySelectorAll('a[href*="index.html"]').forEach(link => {
    const url = new URL(link.href)
    if (url.origin === location.origin) {
      url.pathname = url.pathname.replace(/\/index\.html$/, '/')
      link.href = url.href
    }
  })
}

const menuButton = document.querySelector('.menu-toggle')
const compact = window.matchMedia('(max-width: 1000px)')
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open))
  menuButton.setAttribute('aria-label', open?'Zavřít navigaci':'Otevřít navigaci')
}
setMenu(false)
compact.addEventListener('change',()=>setMenu(false))
const menuOpen = ()=>menuButton.getAttribute('aria-expanded')==='true'
menuButton.addEventListener('click',()=>setMenu(!menuOpen()))
document.addEventListener('keydown',event=>{
  if (event.key === 'Escape' && menuOpen()) {
    setMenu(false)
    menuButton.focus()
  }
})
document.addEventListener('click',event=>{
  if (menuOpen() && !menuButton.contains(event.target)) setMenu(false)
})
document.addEventListener('focusin',event=>{
  if (menuOpen() && !event.target.closest('.masthead')) setMenu(false)
})

function setupCatalog(root) {
  const clean = text=>text.toLocaleLowerCase('cs').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
  const input = root.querySelector('#hledat')
  const select = root.querySelector('select')
  const clear = root.querySelector('.clear')
  const buttons = [...root.querySelectorAll('[data-filter]')]
  const items = [...root.querySelectorAll('[data-terms]')].map(card=>({card,terms:clean(card.dataset.terms)}))
  const status = root.querySelector('#vysledky')
  const total = root.querySelector('.total')
  const empty = root.querySelector('.no-results')
  const url = new URL(location.href)
  const params = url.searchParams
  let goal = buttons.find(btn=>btn.dataset.filter===params.get('cil'))?.dataset.filter ?? ''
  input.value=(params.get('q')||'').slice(0,120)
  const update=()=>{
    const words=clean(input.value).split(' ')
    let n=0
    for (const {card,terms} of items) {
      card.hidden = Boolean(goal && card.dataset.goal !== goal) || !words.every(word=>terms.includes(word))
      if (!card.hidden) n++
    }
    for (const btn of buttons) btn.setAttribute('aria-pressed',String(goal===btn.dataset.filter))
    empty.hidden = n!==0
    select.value=goal
    clear.hidden=!input.value
    total.textContent=n
    status.textContent=`Zobrazeno ${n} z ${items.length} produktů.`
    if (location.protocol==='file:') return
    const next = new URL(location.href)
    for (const [k,v] of [['q',input.value.trim()],['cil',goal]]) {
      if (v) next.searchParams.set(k,v)
      else next.searchParams.delete(k)
    }
    if (next.href !== location.href) history.replaceState(null,'',next)
  }
  for(const btn of buttons) {
    btn.addEventListener('click',()=>{
      goal=btn.dataset.filter
      update()
    })
  }
  input.addEventListener('input',update)
  select.addEventListener('change',()=>{goal=select.value;update()})
  function reset() {
    input.value=''
    input.focus({preventScroll:true})
    update()
  }
  clear.addEventListener('click',reset)
  empty.querySelector('button').addEventListener('click',()=>{
    goal=''
    reset()
    root.scrollIntoView()
  })
  update()
  window.addEventListener('pageshow',update)
}
const catalog = document.querySelector('.catalog')
if (catalog) setupCatalog(catalog)

function setupGallery(root) {
  const stage = root.querySelector('.stage')
  const img = stage.querySelector('img')
  const full = img.src
  const dialog = root.querySelector('dialog')
  const zoom = stage.querySelector('.zoom')
  const group = root.querySelector('.thumbnails')
  if (group) {
    group.hidden=false
    const buttons=[...group.querySelectorAll('button')]
    buttons.forEach((btn,i)=>btn.addEventListener('click',()=>{
      const thumb=btn.querySelector('img')
      img.src=i ? thumb.src : full
      img.alt=thumb.alt
      img.classList.toggle('alternate',!!i)
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
    }))
  }
  if (typeof dialog.showModal !== 'function') return
  zoom.hidden=false
  stage.addEventListener('click',()=>{
    dialog.querySelector('img')?.remove()
    dialog.append(img.cloneNode())
    dialog.showModal()
  })
  dialog.addEventListener('click',e=>{ if(e.target===dialog) dialog.close() })
}
const gallery=document.querySelector('.gallery')
if(gallery) setupGallery(gallery)
function showTarget() {
  if(location.hash==='#faq') {
    const faq=document.getElementById('faq')
    if(faq) faq.open=true
  }
}
window.addEventListener('hashchange',showTarget)
showTarget()
