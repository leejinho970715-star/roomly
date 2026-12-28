// Keep the rendered snapshot in this tab until the user chooses a destination.
export function previewShare(blob) {
  const modal = document.getElementById('sharePreview')
  const image = modal.querySelector('img')
  const download = modal.querySelector('a')
  const status = modal.querySelector('[role=status]')
  const send = modal.querySelector('#sendImage')
  const copy = modal.querySelector('#copyImage')
  const url = URL.createObjectURL(blob)
  const file = new File([blob], 'Roomly.png', {type:'image/png'})
  const data = {files:[file]}
  const buttons = [send,copy]
  let active = true
  image.src = download.href = url
  send.hidden = !(navigator.share && navigator.canShare?.(data))
  copy.hidden = !(navigator.clipboard?.write && window.ClipboardItem)
  status.textContent = send.hidden
    ? '이 브라우저에서는 PNG를 저장해 SNS 게시물에 첨부하세요.'
    : '공유할 앱을 선택해 주세요. 앱이 목록에 없으면 PNG를 저장해 첨부하세요.'
  function action(button, task, success) {
    button.disabled = false
    button.onclick = async () => {
      buttons.forEach(b => b.disabled = true)
      try {
        await task()
        if (active) status.textContent = success
      } catch (error) {
        if (active) status.textContent = error.name === 'AbortError'
          ? '공유를 취소했어요.'
          : '이 브라우저에서 작업을 완료하지 못했어요. PNG를 저장해 첨부하세요.'
      } finally {
        if (active) buttons.forEach(b => b.disabled = false)
      }
    }
  }
  action(send, () => navigator.share(data), '공유 창으로 이미지를 전달했어요.')
  action(copy, () => navigator.clipboard.write([new ClipboardItem({'image/png':blob})]), '이미지를 복사했어요. 게시물이나 대화창에 붙여넣으세요.')
  modal.onclose = () => {
    active = false
    image.removeAttribute('src')
    download.removeAttribute('href')
    send.onclick = copy.onclick = null
    URL.revokeObjectURL(url)
  }
  modal.showModal()
  modal.scrollTop = 0
}
