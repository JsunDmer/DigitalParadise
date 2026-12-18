// 四张插画会同时出现在选关地图上，渐变引用需在整份 HTML 中唯一。
function illustration(name, colors, drawing) {
  const prefix = 'atlas-' + name + '-'
  const defs = Object.entries(colors).map(([key, [light, dark]]) =>
    `<linearGradient id="${prefix}${key}" x1=".3" x2=".56" y2="1">
      <stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/>
    </linearGradient>`
  ).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 154" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">
    <defs>${defs}</defs>${drawing.replaceAll('url(#', 'url(#' + prefix)}
  </svg>`
}

const oval = (x, y, rx, ry, fill) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`
const dot = (x, y, r, fill) => oval(x, y, r, r, fill)
const gleam = (x, y, size, color = '#fff') =>
  `<path transform="translate(${x} ${y}) scale(${size})" fill="${color}" d="M0-1 Q.07-.14 .8 0 Q.07.14 0 1 Q-.07.14-.8 0 Q-.07-.14 0-1"/>`
const star = (x, y, size, color) =>
  `<path transform="translate(${x} ${y}) scale(${size})" fill="${color}" d="M-3-9 Q0-16 3-9 L5-5 10-4 Q16-3 11 2 L8 5 9 10 Q10 15 4 12 L0 10 -5 12 Q-10 15-9 9 L-8 5 -12 1 Q-16-3-10-4 L-5-5Z"/>`

const cocoa = '#492936'
function face(x, y, scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    ${[-1, 1].map(i =>
      oval(i*13, 5, 4.1, 2.5, '#ff8b78') +
      oval(i*9, 0, 2.8, 3.7, cocoa) + dot(i*9-.7, -1.2, 1, '#fff')
    ).join('')}
    <path d="M-4 4Q0 10 4 4" fill="none" stroke="${cocoa}" stroke-width="2.4"/>
  </g>`
}

function blossom(x, y, r, fill) {
  return `<g transform="translate(${x} ${y}) scale(${r})">
    <path fill="#178c63" d="M0 4Q-14-4-10 3Q-8 8 0 8Q9 9 12 1Q7-2 0 4"/>
    <path fill="${fill}" d="M-3-4C-3-10 4-10 4-4C10-5 11 2 5 3C8 9 2 10 0 6C-3 10-7 8-5 3C-11 2-9-5-3-4"/>
    ${dot(0,0,3.5,'#ffbd14')}
  </g>`
}

const grass = ['#dbfa58','#61c72c']
const red = ['#ff8754','#eb2938']
const honey = ['#fff68b','#ffaf0c']
const cream = ['#fffcde','#ffba5f']
const turf = `
  ${oval(100,130,88,19,'#157baa21')}
  <path fill="#d78945" d="M11 104Q10 145 99 145Q187 145 189 104Z"/>
  ${oval(100,109,89,29,'#ffcf73')}
  <path fill="#259463" d="M10 102V109C16 133 63 125 80 132Q102 139 115 130C140 125 184 133 190 108V102Z"/>
  ${oval(100,103,90,25,'url(#grass)')}
  ${oval(100,99,75,14,'#5d993160')}
`
const door = (x, y) => `<g transform="translate(${x} ${y})">
  <path fill="#0aa99f" stroke="#a65b31" stroke-width="3" d="M-11 0V-16A11 11 0 0 1 11-16V0Z"/>
  <path fill="none" stroke="#78f0c8" stroke-width="2" d="M-7-16Q-7-22-1-23"/>
  ${dot(6,-10,2.4,'#ffdb49')}
  <rect x="-16" y="-1" width="32" height="5" rx="2.5" fill="#cd7743"/>
</g>`
const windowPane = (x,y,r) => `<g transform="translate(${x} ${y}) scale(${r})">
  <circle r="7" fill="#4aafde" stroke="#a96336" stroke-width="2.5"/>
  <path stroke="#fff4c5" stroke-width="2" d="M-6 0H6M0-6V6"/>
</g>`

function apple(x,y) {
  return `<g transform="translate(${x} ${y})">
    <path fill="#337b2f" d="M0-4Q-1-13 9-11Q9-5 0-4"/>
    <path fill="url(#red)" d="M0-5C12-10 9 9 0 7C-10 10-11-10 0-5"/>
    ${dot(-4,-2,1.7,'#fff6cb')}
  </g>`
}

const rainbow = illustration('rainbow', {grass, red, cream, bear:['#ffc16a','#df732a']}, `
  <g fill="none" stroke-width="9">
    ${['#ff5d69','#ffbf24','#7dd958','#1bcadf','#858bff'].map((color,i) => {
      const r = 72 - 7.5*i
      return `<path stroke="${color}" d="M${100-r} 81a${r} ${r} 0 0 1 ${2*r} 0"/>`
    }).join('')}
  </g>
  ${gleam(24,29,9,'#ffba20')}${gleam(175,37,8,'#ffba20')}
  ${turf}
  <path fill="#ffe592" d="M143 106Q133 115 164 120L146 125Q110 116 128 106Z"/>
  <path fill="#237e54" d="M167 103Q142 96 170 57Q203 103 167 103"/>
  <rect fill="#b86939" x="145" y="44" width="13" height="30" rx="3"/>
  <rect fill="#ffe8a7" x="142" y="39" width="19" height="8" rx="3"/>
  <path fill="url(#cream)" d="M101 68L133 40L164 68V100Q164 105 158 105H101Z"/>
  <path fill="none" stroke="#bc422e" stroke-width="13" d="M97 71L132 39L167 71"/>
  <path fill="none" stroke="#ff5439" stroke-width="12" d="M97 67L132 35L167 67"/>
  <path fill="none" stroke="#ffab70" stroke-width="3" d="M98 64L130 35"/>
  ${windowPane(132,62,1)}${windowPane(154,84,.7)}${door(132,104)}
  <path fill="#99502d" d="M41 104Q52 80 32 69L64 66Q48 84 60 104Z"/>
  ${oval(51,65,37,23,'#329948')}${dot(34,60,19,'url(#grass)')}${dot(70,57,19,'url(#grass)')}
  ${dot(50,44,22,'url(#grass)')}${dot(51,63,22,'#6cc827')}
  ${apple(30,65)}${apple(51,42)}${apple(70,60)}
  ${oval(80,116,30,6,'#50873377')}
  ${oval(81,105,19,14,'#12a7b8')}${star(81,110,.43,'#ffcd17')}
  ${dot(66,69,10,'#ba602f')}${dot(98,69,10,'#ba602f')}
  ${dot(66,69,6,'#ffac8b')}${dot(98,69,6,'#ffac8b')}
  ${oval(82,85,25,20,'url(#bear)')}${oval(82,92,10,8,'#ffe7b5')}
  ${face(82,84,1.15)}${oval(82,88,3.8,2.5,cocoa)}
  ${oval(60,101,6,9,'url(#bear)')}${oval(101,104,6,8,'url(#bear)')}
  ${blossom(26,103,1,'#fff')}${blossom(43,111,.86,'#ff6191')}${blossom(167,104,.98,'#fff')}
`)

const meadow = illustration('meadow', {grass, cream, honey, cap:['#ff8171','#ec2362'], wings:['#fff','#92e5ff']}, `
  ${turf}
  <path fill="#1f9e63" d="M16 102Q-3 48 38 90Q31 50 58 85C74 72 93 73 113 94Q143 87 172 68Q199 52 176 91Q200 82 182 102Z"/>
  <path fill="url(#cream)" d="M103 52Q103 66 94 90Q88 111 133 109Q168 110 161 89Q151 62 154 54Z"/>
  ${windowPane(147,83,1)}${door(119,107)}
  ${oval(126,62,44,9,'#ba5644')}
  <path fill="url(#cap)" d="M80 51C84 30 108 9 127 10C154 11 174 37 176 54Q177 66 158 65Q123 59 92 65Q73 67 80 51Z"/>
  <path fill="none" stroke="#ffba98" stroke-width="4" d="M88 42Q96 25 111 21"/>
  ${oval(99,48,8,7,'#fff4ca')}${oval(125,29,11,9,'#fff4ca')}${dot(131,52,4.2,'#fff4ca')}${dot(155,44,8,'#fff4ca')}
  <path fill="none" stroke="#a36636" stroke-dasharray="3 6" stroke-width="2.5" d="M15 95C52 111 75 78 86 91Q90 104 72 101Q49 96 62 71"/>
  <g transform="rotate(-10 52 56)">
    <path fill="url(#wings)" stroke="#54bedb" stroke-width="2.5" d="M62 49C33 16 55 1 66 21Q72 26 69 44C85 2 107 31 82 42Z"/>
    <path fill="${cocoa}" d="M77 49L93 56L74 63Z"/>
    ${oval(61,58,27,21,'url(#honey)')}
    <path fill="#663545" d="M65 37Q76 55 65 79L55 79Q65 58 55 38ZM80 43Q85 59 75 76L82 71Q91 59 86 50Z"/>
    <path d="M30 38Q25 25 17 26M43 35Q40 22 47 19" fill="none" stroke="${cocoa}" stroke-width="3"/>
    ${dot(17,26,4,cocoa)}${dot(47,19,4,cocoa)}
    ${dot(36,56,24,'url(#honey)')}${face(34,55,1.12)}
    <path d="M20 45Q24 39 31 38" stroke="#fff6c0" stroke-width="3" fill="none"/>
  </g>
  ${gleam(15,16,8,'#ffb31b')}${gleam(170,22,9,'#ffb31b')}
  ${blossom(30,94,1.62,'#ffe74a')}${blossom(52,108,1.6,'#ff669e')}${blossom(78,107,1.23,'#fff')}
  ${blossom(101,117,.74,'#ffc5d4')}${blossom(140,116,.87,'#fff')}${blossom(155,105,1.1,'#ff679b')}${blossom(173,92,1.45,'#ffe544')}
`)

function bubble(x,y,r) {
  return `<g transform="translate(${x} ${y}) scale(${r})">
    <circle r="1" fill="url(#water)" fill-opacity=".65" stroke="#3bc4f3" stroke-width=".14"/>
    <path d="M-.65-.13Q-.52-.62-.17-.67" fill="none" stroke="white" stroke-width=".26"/>
  </g>`
}
function claw(x,y,dir) {
  return `<g transform="translate(${x} ${y}) scale(${dir} 1)">
    <path d="M-20 29Q-5 28 0 5" stroke="#dd3c31" stroke-width="10" fill="none"/>
    <path fill="url(#red)" d="M-2 16C-20 15-24-13-9-18Q-4-19-4-14L-2-2 9-14Q14-19 17-10Q26 14-2 16"/>
    <path fill="none" stroke="#ffc590" stroke-width="3" d="M-12-9Q-16-1-12 4"/>
  </g>`
}
const reef = illustration('reef', {
  red, honey, sand:['#fff5b5','#ffc15f'], water:['#94fffb','#00afd9'], shell:['#ffb2cf','#b35bef']
}, `
  ${oval(100,122,95,25,'#0ea7d3')}
  ${oval(100,116,96,24,'url(#water)')}
  ${oval(100,113,85,23,'#edfbfa')}
  ${oval(99,108,82,24,'url(#sand)')}
  ${oval(92,102,53,10,'#df954867')}
  <path stroke="#fb648e" stroke-width="9" fill="none" d="M28 105Q25 87 13 79M23 88Q34 83 34 72M151 102L154 35M154 76Q176 70 176 47M176 62L188 57M154 58Q137 56 136 43"/>
  <path fill="#0db299" d="M168 105C154 89 151 51 164 71L170 91C172 68 198 52 186 77L177 93Q202 79 182 103Z"/>
  ${bubble(23,39,6)}${bubble(64,21,12)}${bubble(116,13,6)}${bubble(174,25,10)}
  ${gleam(90,27,7,'#26c1da')}
  <g transform="translate(83 76) rotate(-4)">
    <path d="M-17 11L-38 15L-45 25M-8 17L-23 23L-27 30M17 11L38 15L45 25M8 17L23 23L27 30" fill="none" stroke="#ee5433" stroke-width="8"/>
    ${claw(-44,-16,-1)}${claw(44,-16,1)}
    ${oval(0,2,38,27,'url(#red)')}
    ${oval(0,12,26,14,'#ffac6d')}
    ${[-1,1].map(i =>
      dot(i*16,-21,14,'#ff6143')+dot(i*16,-21,11,'#fffceb')+
      oval(i*15,-20,5.3,6.6,cocoa)+dot(i*15-1,-23,2,'#fff')+
      oval(i*22,-1,7,4,'#ff9877')
    ).join('')}
    <path d="M-8 1Q0 11 8 1" fill="none" stroke="${cocoa}" stroke-width="3.6"/>
  </g>
  <g transform="translate(153 110) rotate(12)">
    <path fill="url(#shell)" stroke="#bb53ca" stroke-width="1.5" d="M0 0C-37-6-25-25-17-21Q-14-33-6-28Q0-38 7-28Q17-31 18-21C29-22 33-5 0 0Z"/>
    <path stroke="#ffcce7" stroke-width="2" fill="none" d="M-16-20L-7-3M-6-26L-2-4M6-26L2-4M16-20L6-4"/>
    ${oval(0,0,23,9,'#c357d4')}${oval(0,-3,23,8,'#ffbfe7')}${dot(0,-9,10,'#b3f7ff')}${dot(-1,-11,8,'#fffdfb')}
  </g>
  ${star(37,112,.96,'url(#honey)')}${dot(35,110,2.7,'#fffbd6')}
  ${dot(64,120,2,'#e99749')}${dot(73,123,1.4,'#e99749')}${dot(111,115,2,'#ffe68e')}
  <path stroke="white" stroke-width="2.6" fill="none" d="M10 117L20 122M134 137L146 135"/>
`)

function tower(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-15" width="30" height="54" rx="5" fill="url(#stone)"/>
    <rect x="-16" y="2" width="32" height="5" rx="2.5" fill="#aa88ed"/>
    <path fill="#6948a5" d="M-6 29V18A6 6 0 0 1 6 18V29Z"/>
    <path fill="#ffe354" d="M-4 27V19A4 4 0 0 1 4 19V27Z"/>
    <path d="M-19-4Q-10-14-3-31Q0-37 3-31Q10-14 19-4Q23 2 17 2H-17Q-23 2-19-4" fill="url(#roof)"/>
    <path d="M-14-6L-4-21" fill="none" stroke="#ffbdf1" stroke-width="3"/>
    <rect x="-21" y="-1" width="42" height="5" rx="2.5" fill="url(#honey)"/>
    ${dot(0,-32,3.5,'#ffe979')}
  </g>`
}

const night = illustration('night', {
  sky:['#302086','#5286ef'], stone:['#fffbea','#bca2f8'], roof:['#ff8bba','#dd3996'],
  cloud:['#fff','#8dc9ff'], honey
}, `
  <path fill="url(#sky)" d="M17 94A83 85 0 0 1 183 94Q183 125 100 130Q17 125 17 94"/>
  <path fill="url(#honey)" d="M73 23A22 22 0 1 0 87 57A23 23 0 0 1 73 23"/>
  ${gleam(80,39,7,'#ffe584')}${gleam(37,72,6)}${gleam(153,51,8,'#ffd857')}
  ${gleam(136,31,4)}${gleam(175,82,5)}${gleam(95,21,4)}
  ${dot(167,64,2,'#fff')}${dot(92,51,1.5,'#fff')}${dot(47,69,1.8,'#fff')}${dot(82,65,2,'#fff')}
  ${oval(97,123,87,23,'#82a8ec')}
  ${oval(93,119,74,22,'url(#cloud)')}
  <path d="M112 32V7" stroke="#ffb42b" stroke-width="3"/>
  <path d="M113 7Q124 4 135 14Q123 13 113 19Z" fill="#ff5990"/>
  ${tower(112,63,1.14)}
  ${tower(79,86,.9)}${tower(145,85,.96)}
  <path fill="url(#stone)" d="M92 119V84L112 72L132 84V119Z"/>
  <path d="M91 87L112 73L133 87" stroke="#8549df" fill="none" stroke-width="6"/>
  ${star(112,85,.46,'#ffb800')}
  <path fill="url(#honey)" d="M101 120V106A11 11 0 0 1 123 106V120Z" stroke="#8a6fc6" stroke-width="3"/>
  <path fill="url(#cloud)" d="M25 132C-4 131 1 98 23 103C26 84 59 90 55 109C69 101 82 105 83 117Q98 120 88 136Q61 147 25 132"/>
  <path fill="url(#cloud)" d="M119 134C107 129 115 111 129 116Q133 101 148 107C146 85 177 83 178 103C201 99 202 128 181 131Q144 147 119 134"/>
  <g transform="rotate(-10 51 102)">
    ${star(51,105,1.92,'#f5931c')}${star(51,102,1.92,'url(#honey)')}${face(51,102,.93)}
    ${dot(49,88,2.8,'#fffce3')}
  </g>
  ${star(166,111,.63,'#ffbe28')}${gleam(102,129,8)}${gleam(24,79,8,'#ffdd48')}
`)

export const atlasArt = [rainbow, meadow, reef, night]
