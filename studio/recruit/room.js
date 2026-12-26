(() => {
  if (window.frameElement?.dataset.disc !== 'recruit') return
  const mast = document.querySelector('.mast')
  const style = document.createElement('style')
  style.textContent = `
    header .mast {width:94%; gap:12px}
    .mast .roomTools {display:flex; align-items:center; gap:clamp(10px,1.6vw,30px)}
    .mast .roomAction {color:#354074;font-size:14px;min-height:40px;white-space:nowrap}
    .mast .roomAction:hover {color:#14193d;text-decoration:underline;text-underline-offset:5px}
    @media(max-width:1050px){header .mast nav{display:none}}
    @media(max-width:460px){.mast .imprint b,.mast .gallery i,.roomAction span{display:none}
      .mast .roomAction,.mast .gallery{font-size:12px;padding-inline:2px}}
  `
  document.head.append(style)
  const send = action => parent.postMessage('recruit:' + action, location.origin)
  for (const [selector, action, text] of [
    ['.imprint','room','← 返回<span>房间</span>'], ['.gallery','eject','退盘']
  ]) {
    const item = mast.querySelector(selector)
    const group = document.createElement('div')
    group.className = 'roomTools'
    const button = document.createElement('button')
    button.className = 'roomAction'
    button.innerHTML = text
    button.onclick = () => send(action)
    item.replaceWith(group)
    group.append(...(action === 'room' ? [button,item] : [item,button]))
  }
  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.repeat || document.querySelector('dialog[open], #editor.expanded')) return
    e.preventDefault()
    send('room')
  }, true)
})()

;window.frameElement?.dispatchEvent(new Event('exhibit-ready'))
