// Keep GLB markers consistent with the indoor 2D and Fengmap markers.
export function indoorDeviceIcon(type, info = {}, sos = false) {
  if (type === 'person') {
    if (sos) return 'usersos.png'
    if (Number(info.status) === 3) return 'user1down.png'
    const colour = Number(info.colour)
    if (colour >= 1 && colour <= 10 && Number.isInteger(colour)) return colour + '.png'
    if ([11, 12, 13].includes(colour)) return 'alarm.png'
    return 'user1.png'
  }
  if (type === 'asset') return 'beacon1.png'
  if (type === 'tbox') {
    if (sos) return 'tboxsos.png'
    if (Number(info.status) === 3) return 'tboxdown.png'
    return 'tbox.png'
  }
  return 'user1.png'
}
