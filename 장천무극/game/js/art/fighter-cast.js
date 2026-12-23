// 결투 그림의 차림표. 색과 소품은 portraits.js의 초상과 맞춘다.
// col 겉옷, trim 바지·깃, sash 띠, robe 옷자락 길이(0 짧음~1 발목), sleeve 소매 너비, w 몸통 너비, h 키
export const CAST = {
  sobaek: { skin: '#e2b48e', hair: '#17131f', col: '#34507e', trim: '#1a2748', inner: '#ece4d2', sash: '#8a4a2a', robe: 0.42, sleeve: 0.25, tail: 'pony', cord: '#d0352c', backBow: 1 },
  jinsam: { skin: '#b98260', hair: '#8c8f9e', col: '#5a4a44', trim: '#352b30', inner: '#8a7a66', sash: '#6b2a20', robe: 0.42, sleeve: 0.35, tail: 'bun', beard: 'scruff', patches: 1, oneArm: 1, weapon: 'cane' },
  sohye: { skin: '#f0cbb0', hair: '#14121c', col: '#a9b6c4', trim: '#4d6078', inner: '#f8f6f0', sash: '#5d7088', robe: 0.88, sleeve: 0.6, w: 0.86, h: 0.95, tail: 'long', hat: 'whiteBand', weapon: 'sheathed' },
  orak: { skin: '#a97a5e', hair: '#1a1518', col: '#262632', trim: '#14141c', sash: '#5a4630', robe: 0.5, sleeve: 0.2, w: 1.16, fur: '#3a3a48', hat: 'furRound', beard: 'goatee', weapon: 'dagger' },
  assassin: { skin: '#a97a5e', hair: '#0d0e16', col: '#1c2032', trim: '#12141f', sash: '#4a5270', robe: 0.24, sleeve: 0.05, w: 0.92, hat: 'hood', mask: 1, weapon: 'dagger', scarf: '#2c3350' },
  hasan: { skin: '#b67c56', hair: '#4e2f1c', col: '#a3241c', trim: '#5c0f10', inner: '#2a0d10', sash: '#d8a84e', robe: 0.8, sleeve: 0.55, w: 1.2, tail: 'long', beard: 'full', hat: 'goldBand', flame: 1 },
  sagara: { skin: '#b57d55', hair: '#2a2326', col: '#c08a34', trim: '#7a4a1c', robeOver: '#9c1f1b', sash: '#d8a84e', robe: 0.92, sleeve: 0.4, w: 1.26, bald: 1, beads: '#4a1c14', weapon: 'wheel', bareArm: 1 },
  janggunbo: { skin: '#cf9a74', hair: '#2a2628', col: '#7d7f86', trim: '#55575e', inner: '#c9c5ba', sash: '#3d3f48', robe: 0.62, sleeve: 0.7, w: 1.04, tail: 'bun', pin: '#c9a878', beard: 'scruff', barefoot: 1 },
  namgung: { skin: '#e4bf9f', hair: '#74747f', col: '#e4dfd0', trim: '#a59c84', inner: '#ffffff', sash: '#c8a85c', robe: 0.94, sleeve: 0.9, tail: 'bun', hat: 'crown', beard: 'long', weapon: 'sword' },
  namgungblade: { skin: '#d9b698', hair: '#8c8c98', col: '#cfc8b6', trim: '#8d8470', inner: '#ffffff', sash: '#6b1a16', robe: 0.9, sleeve: 0.9, tail: 'long', beard: 'long', weapon: 'dragon' },
  hajokdo: { skin: '#dcb08c', hair: '#4a464e', col: '#46725f', trim: '#2c4a40', inner: '#fbf8ee', sash: '#e6e2d2', robe: 0.96, sleeve: 1, w: 0.94, tail: 'long', pin: '#7fb8a4', beard: 'thin', weapon: 'sword', guqin: 1 },
  temur: { skin: '#c48a60', hair: '#15110f', col: '#59606e', trim: '#343a48', sash: '#a3542c', robe: 0.56, sleeve: 0.25, w: 1.14, fur: '#a5a5ac', hat: 'furTail', hatCol: '#4a5264', backBow: 1 },
  soldier: { skin: '#a57350', hair: '#181414', col: '#54606e', trim: '#4a3626', sash: '#7a5a3a', robe: 0.42, sleeve: 0.1, w: 1.14, hat: 'helmet', beard: 'goatee', scales: 1, weapon: 'spear' },
  soso: { skin: '#e8b795', hair: '#3a2624', col: '#7a5a40', trim: '#4a3428', inner: '#b59a78', sash: '#b0562f', robe: 0.3, sleeve: 0.5, h: 0.87, tail: 'nest', patches: 1, weapon: 'bamboo' },
  rebel: { skin: '#c08a66', hair: '#1d181a', col: '#6a5e50', trim: '#3a332e', inner: '#a5977c', sash: '#8f2f24', robe: 0.42, sleeve: 0.2, tail: 'bun', hat: 'redBand', beard: 'goatee', weapon: 'sabre' },
  villager: { skin: '#c89470', hair: '#2a2224', col: '#7a7058', trim: '#4c463a', inner: '#b0a486', sash: '#4a4436', robe: 0.32, sleeve: 0.3, w: 0.96, h: 0.95, hat: 'cloth', hatCol: '#a59a78' },
  shade: { skin: '#3a4260', hair: '#10152a', col: '#1c2442', trim: '#141a34', sash: '#2c3660', robe: 0.6, sleeve: 0.4, tail: 'bun' },
};
export const FIGHTERS = ['sobaek', 'jinsam', 'sohye', 'orak', 'assassin', 'hasan', 'sagara', 'janggunbo', 'namgung', 'namgungblade', 'singjo', 'hajokdo', 'temur', 'soldier', 'soso', 'rebel', 'villager'];
