(() => {
  if (window.frameElement?.dataset.disc !== 'hmi') return
  const bar = document.querySelector('header')
  const send = action => parent.postMessage('hmi:' + action, location.origin)
  bar.classList.add('inRoom')
  const ready = () => window.frameElement?.dispatchEvent(new Event('exhibit-ready'))
  document.querySelector('#meter > img').decode().then(ready, ready)
  for (const [action, label] of [['room', '← 返回房间'], ['eject', '退盘']]) {
    const button = document.createElement('button')
    button.className = 'roomAction'
    button.textContent = label
    button.onclick = () => send(action)
    if (action === 'room') bar.prepend(button)
    else bar.append(button)
  }
  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.repeat || document.querySelector('dialog[open], #menu[aria-expanded="true"]')) return
    e.preventDefault()
    send('room')
  }, true)
})()
