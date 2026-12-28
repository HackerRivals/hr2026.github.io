// Option indexes are stored in profiles. Append new choices to keep previous designs intact.
export const avatarLabels = {
  skin: 'Skin tone', hair: 'Hairstyle', hairColor: 'Hair color', eyes: 'Eye shape',
  eyeColor: 'Eye color', expression: 'Expression', facialHair: 'Facial hair',
  accessory: 'Accessory', outfit: 'Outfit', background: 'Neon accent',
};

const styles = (...labels) => labels.map(label => ({ label }));
const palette = (...rows) => rows.map(([label, color, shadow, light]) => ({ label, color, shadow, light }));
export const avatarOptions = {
  skin: palette(
    ['Pearl','#ffebdd','#e8a79e','#fff9f1'], ['Peach','#ffd5b2','#da8c79','#ffefe1'],
    ['Honey','#f5bb83','#c77257','#ffdeac'], ['Sand','#dda373','#af574e','#ffcf93'],
    ['Amber','#cb8056','#8c4140','#f5ab6f'], ['Bronze','#a76248','#703339','#da8962'],
    ['Cocoa','#80473e','#4e2637','#bd6d4b'], ['Espresso','#593240','#301929','#945349'],
  ),
  hair: styles('Side sweep', 'Long layers', 'Spikes', 'Blunt bob', 'Curls', 'Braids', 'Twin buns', 'Buzz cut'),
  hairColor: palette(
    ['Ink','#272642','#100f24','#55577e'], ['Chestnut','#683536','#291728','#b45a46'],
    ['Copper','#d34d30','#6b2330','#ff9f47'], ['Gold','#f6c04f','#b35d42','#fff6a9'],
    ['Silver','#d9e7fa','#717bad','#ffffff'], ['Cobalt','#3153c7','#21185e','#56c4ff'],
    ['Violet','#8551ce','#391e6c','#c99bff'], ['Rose','#f763a1','#872b62','#ffbed8'],
    ['Mint','#21bda8','#0f4563','#9cffe0'], ['Crimson','#bc2346','#551534','#ff6972'],
  ),
  eyes: styles('Winged', 'Round', 'Sharp'),
  eyeColor: palette(
    ['Aqua','#0de9f7'], ['Umber','#a95832'], ['Amber','#ffb920'], ['Jade','#3ddb86'],
    ['Blue','#438bff'], ['Violet','#b67aff'], ['Rose','#ff5080'], ['Steel','#a7bad7'],
  ),
  expression: styles('Smile', 'Focused', 'Grin', 'Wink'),
  facialHair: styles('None', 'Goatee', 'Beard'),
  accessory: styles('None', 'Headphones', 'Glasses', 'Visor', 'Ear cuffs', 'Face markings'),
  outfit: styles('Tech jacket', 'Hoodie', 'Armor'),
  background: palette(
    ['Cyan','#17f7fc'], ['Pink','#ff419a'], ['Purple','#ad76ff'], ['Volt','#d8fd38'],
    ['Tangerine','#ff793e'], ['Sky','#4db8ff'], ['Mint','#31f7ae'], ['Cherry','#ff3c5c'],
  ),
};
export const defaultAvatar = {
  skin: 2, hair: 0, hairColor: 0, eyes: 0, eyeColor: 0, expression: 0,
  facialHair: 0, accessory: 1, outfit: 0, background: 0,
};

// All coordinates are in a 256-unit square. Only local artwork and palette values enter the SVG.
const ink = '#120e26';
const group = (markup, attrs) => `<g ${attrs}>${markup}</g>`;
const mirror = markup => group(markup, 'transform="translate(256 0) scale(-1 1)"');
const pair = markup => markup + mirror(markup);
const fill = (d, color = ink) => `<path fill="${color}" d="${d}"/>`;
const line = (d, color = ink, w = 1.5) => `<path fill="none" stroke="${color}" stroke-width="${w}" d="${d}"/>`;
const shape = (d, color, w = 2) => `<path fill="${color}" stroke="${ink}" stroke-width="${w}" d="${d}"/>`;
const oval = (x, y, rx, ry, color) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;

function backdrop(neon) {
  return `<radialGradient id="sky" cy="35%" r="75%">
    <stop stop-color="${neon}"/><stop offset="1" stop-color="#101331"/>
  </radialGradient><rect width="256" height="256" fill="url(#sky)"/>` +
    fill('M0 128 128 0H0M256 128 128 256h128M0 141 141 0h12L0 153', '#121439') +
    group(line('M-10 213 213 -10M32 266 266 32M-10 103 103 -10', neon, 1) +
      '<circle cx="128" cy="128" r="108" fill="none" stroke="white" stroke-width="2" stroke-dasharray="120 6 3 6"/>',
    'opacity=".55"') +
    pair(fill('M9 93h27l-7 7H2M6 105h10l-2 2H4M11 136h40l-3 3H8M20 58h12v2H20', neon));
}

function shoulders(outfit, skin, neon) {
  const neck = shape('M101 158H155L160 203 203 240 128 282 53 240 96 203Z', skin.color) +
    fill('M101 158H155L158 191 114 221 127 237 96 207Z', skin.shadow) +
    fill('M100 168H155L157 184 127 209 99 196Z', '#4c2038') +
    line('M143 210 134 228M111 211 121 228', skin.shadow, 2);
  if (outfit === 1) return neck + shape('M94 204Q128 255 162 204L215 233V260H41V233Z', ink) +
    pair(shape('M94 183Q49 174 39 202L29 222Q2 228 -5 266H117Q106 214 94 183Z', '#45496d') +
      fill('M95 191Q60 184 49 199L110 241Z', '#171a36') +
      fill('M2 266 31 227 56 222 33 218Q78 206 107 252L72 237 92 266', '#25253f') +
      line('M29 220Q69 217 103 250', neon, 3) + line('M88 241V257', ink, 5) +
      line('M89 241V257', '#eeefff', 2) + fill('M45 201 58 188 80 187 58 192', '#8890b6'));
  if (outfit === 2) return neck + shape('M92 182H164L176 205 254 229 260 260H-4L2 229 80 205Z', '#242344') +
    pair(shape('M0 221 50 201 95 231 98 266H0Z', '#c6d3ea') +
      fill('M0 253 51 213 79 233 41 225 24 266H0Z', '#7b85ac') +
      shape('M86 173 101 181 106 213 128 226V260L91 240 74 185Z', '#393d63') +
      fill('M82 185 91 179 98 218 127 236V241L94 223Z', neon) +
      fill('M30 266 59 238 69 242 50 266M6 228 44 211 10 233'));
  return neck + shape('M66 227 128 240 190 227V260H66Z', ink) +
    pair(shape('M110 259 76 226Q63 206 60 173L98 180 99 199Z', '#202242') +
      fill('M60 173 92 187 101 217 89 199Z', ink) +
      shape('M-1 266 13 234 79 207 58 167 97 186 109 224 128 242V266Z', '#313053') +
      fill('M20 236 82 211 107 250 68 232 73 266H18M90 188 107 223 128 243V266L96 226Z', '#161631') +
      line('M14 236 68 215 88 250', '#565c8d', 2) +
      fill('M61 174 85 188 90 204 80 196 87 214Z', neon) +
      fill('M35 243 67 231 71 236 32 252M40 238 64 229 62 227 42 234', neon) +
      line('M101 221 124 245V258', '#a2b5d3', 2));
}

const eyeShapes = [
  'M74 114Q95 105 113 122Q105 139 85 133Q77 130 74 114',
  'M74 116Q94 99 113 120Q110 137 93 137Q77 136 74 116',
  'M74 114Q88 111 113 122Q108 134 88 131Q79 130 74 114',
];
function eye(style, iris, skin, focused, shut) {
  const brow = focused
    ? 'M70 98Q80 90 93 95L117 103 111 107 84 98Z'
    : 'M70 98Q87 83 113 97L111 100 90 94Q82 92 70 98';
  if (shut) return fill(brow) + fill('M66 117 77 119Q95 102 114 124Q94 111 77 126Z') +
    line('M74 111Q87 102 102 109M84 130 99 127', skin.shadow, 2);
  const lash = [
    'M65 107 76 111Q98 102 114 123Q89 104 78 120L80 127 66 114 73 115Z',
    'M69 110 76 112Q96 97 114 120Q93 100 76 119L79 129 69 116 73 116Z',
    'M69 109Q87 105 115 123Q97 115 77 115L80 126Z',
  ][style];
  return fill(brow) + line('M76 106Q92 100 108 111', skin.shadow, 1.7) +
    fill(eyeShapes[style], '#fff9f6') +
    group(fill('M67 105H116V126Q100 114 67 123', '#c7c0d8') +
      oval(94, 121, 12, 14, ink) + oval(94, 121, 10, 12, 'url(#iris)') +
      fill('M84 119 92 125 104 119Q101 139 94 126Q86 136 84 119', iris) +
      oval(94, 119, 5.4, 8, ink) + oval(88, 117, 3.5, 3.8, 'white') +
      oval(100, 125, 1.7, 1.7, 'white') + line('M91 130Q94 132 97 130', 'white', 1.4),
    'clip-path="url(#eye)"') + fill(lash) +
    line(style === 1 ? 'M78 129Q82 137 95 137' : 'M78 127Q81 133 91 134', ink, 1.2);
}

function face({ skin, eyes, eyeColor, expression, facialHair, hair, hairColor, neon }) {
  const head = 'M62 94Q61 42 128 42Q195 42 194 94L186 148Q184 167 137 194Q128 199 119 194Q72 167 70 148Z';
  const hairShadow = hair >= 5 ? 'M61 83 128 41 194 77 174 89 145 80 112 78 75 87 70 121Z'
    : 'M60 76 148 45 191 83 173 80 182 98 145 84 147 93 88 84 70 121Z';
  const beard = [
    '',
    fill('M105 179 122 187 134 187 151 179 140 192Q128 202 116 192M123 174H133L128 180Z', hairColor.shadow),
    fill('M64 114 80 150 101 165Q112 156 128 157Q141 156 155 165L176 150 192 114V190L128 205 67 189Z', hairColor.shadow) +
      fill('M105 166Q128 157 151 166L138 180 128 176 118 180Z', skin.color) +
      pair(fill('M74 149 94 170 93 166 110 183 100 179 113 192 85 174', hairColor.color)),
  ][facialHair];
  return pair(shape('M76 127C55 95 41 126 60 151Q68 161 77 153Z', skin.color) +
      fill('M66 145Q73 130 56 124Q64 128 62 138Z', skin.shadow) +
      line('M54 128Q56 116 65 127', ink, 1)) +
    `<clipPath id="head">${fill(head)}</clipPath>` + shape(head, skin.color, 2.4) +
    group(fill(hairShadow, skin.shadow) +
      fill('M175 79 207 95 186 166 119 211 138 190 170 157 181 120Z', skin.shadow) +
      fill('M51 119 67 116 81 160 123 196 80 182Z', skin.light) +
      fill('M191 100 184 145 150 190 195 174Z', neon) +
      pair(oval(86, 143, 14, 5, 'url(#blush)') + line('M78 144 81 140M83 145 86 141M88 145 91 141', skin.shadow, 1)) +
      fill('M127 127 129 142 135 147 128 150 126 147Z', skin.shadow) +
      fill('M126 137 127 144 122 145Z', skin.light) + fill('M125 148 129 151 127 148') +
      fill('M112 171Q128 175 140 170Q129 180 112 171', skin.shadow) + beard +
      [
        line('M112 164Q128 172 144 163M143 162 145 164'),
        line('M116 166Q128 164 140 166'),
        shape('M108 161Q128 167 148 161Q128 183 108 161Z', 'white', 1.5),
        line('M112 166Q127 170 144 160') + fill('M139 161 145 159 146 163'),
      ][expression], 'clip-path="url(#head)"') +
    eye(eyes, eyeColor, skin, expression === 1, false) +
    mirror(eye(eyes, eyeColor, skin, expression === 1, expression === 3));
}

// Back and front locks sandwich the face so the ears, collar and bangs overlap naturally.
function hairstyle({ hair, hairColor: { color, shadow, light }, neon }) {
  const base = d => shape(d, 'url(#hair)', 2.4);
  const low = d => fill(d, shadow);
  const high = d => fill(d, light);
  const rim = d => fill(d, neon);
  const crown = shape('M53 120Q31 23 128 23Q225 23 203 120L128 161Z', shadow);
  const temple = pair(low('M49 84 58 122 61 110 69 140 75 81Z') +
    rim('M49 84 55 116 55 89Z'));
  if (hair === 0) return {
    back: crown + pair(shape('M73 71Q50 81 36 131L51 120 47 153 61 143 56 172 66 164 78 188 80 106Z', shadow)),
    front: base('M153 24Q178 17 196 56L209 51 204 81 216 99 202 94 197 122 191 107 183 142Q183 91 153 67L158 85 145 74Q137 98 108 114L117 89Q92 97 77 118L79 94Q64 115 68 151L53 108 42 117 48 82 31 88 51 60 41 54 74 42 62 35Q91 20 121 24L100 13Q126 11 153 24Z') +
      low('M150 32Q150 69 118 99L131 73 86 100 92 81 66 101Q60 114 65 130L55 101 46 109Q61 74 104 58L88 73Q140 56 150 32M157 36Q149 68 181 95L186 122 193 80 184 89Q165 71 157 36') +
      high('M58 70 88 49 81 59 111 45 102 57 127 49 104 65 110 57 77 72 82 62ZM166 42 189 56 185 50 198 64 196 75 183 62 187 68Z') +
      line('M60 79Q97 37 140 33M170 33Q189 40 194 57', light, 1) +
      rim('M38 82 54 61 52 68ZM111 16Q144 19 153 30L130 23ZM200 67 213 96 205 89Z') +
      line('M92 64Q61 97 70 130M158 55Q139 101 102 115', ink, 1.1),
  };
  if (hair === 1 || hair === 3) {
    const long = hair === 1;
    return {
      back: pair(base(long ? 'M128 21Q56 14 46 89C38 155 51 195 10 236L50 212 41 238 94 216 128 206' :
        'M128 21Q45 16 41 109L33 173 41 168 41 179 69 186 90 182 128 176') +
        low(long ? 'M59 62Q41 114 57 161L38 215 61 200 59 220 129 214V60Z' :
          'M51 72 40 171 52 159 51 179 128 177V61Z') +
        rim(long ? 'M47 89Q46 187 28 215Q52 185 47 89' : 'M43 113 37 167 42 162Z')),
      front: base('M48 124Q32 15 130 16Q217 17 205 123L187 111 177 84 148 88 144 71 141 89 119 92 116 77 110 90 78 86 66 115Z') +
        pair(fill('M60 62Q45 92 56 142L62 130 68 165Q63 113 80 82L89 51Z', color) +
          low('M56 111 61 124 66 110 68 156 73 107 80 85 83 53Z') +
          line('M85 48Q63 89 68 165L60 129 56 141 53 110', ink, 1.7) +
          high('M48 75 56 56 60 60 67 49 66 55 80 50 74 61 61 64 60 69 56 66Z') +
          line('M89 36Q65 60 56 103', light, 1)) +
        low('M80 84 99 78 103 62 103 81 112 76 109 89ZM122 83 138 79 137 47 141 80 141 88 118 91ZM149 85 172 77 168 51 180 84Z') +
        high('M86 56 102 49 99 55 109 50 109 62 97 61 87 66ZM116 51 133 48 136 55 137 50 143 51 142 58 117 60ZM148 49 165 55 169 64 161 60 159 63 151 61Z') +
        line('M105 36 97 86M135 47 136 77M149 36 155 84', shadow, .9) +
        (long ? pair(shape('M52 97Q35 167 69 225L63 194 84 219Q51 176 57 114', color, 1.5) +
          low('M50 130Q44 188 66 214L60 185 77 210Q53 171 50 130') +
          high('M48 143 51 151 53 170 50 164Z')) : '') +
        rim('M63 41Q88 15 133 20L109 23ZM171 30Q193 44 200 76L187 48Z'),
    };
  }
  if (hair === 2) return {
    back: crown,
    front: base('M55 119 33 95 54 98 27 57 60 72 43 32 83 51 74 19 105 40 130 4 136 31 186 9 170 39 215 28 195 61 231 54 206 83 223 88 200 104 198 120 191 111 186 132 172 85 154 71 163 93 135 74 113 99 118 74 88 91 91 77 73 98 67 134Z') +
      low('M47 88 63 95 50 72 77 83 69 51 95 71 102 48 121 65 145 46 144 64 182 52 172 71 205 58 188 83 209 83 193 94 188 116 175 84 151 67 155 84 134 70 118 89 122 70 92 85 96 69 68 99 66 118Z') +
      high('M75 55 92 62 92 50 102 59 109 46 117 52 131 34 129 53 154 35 148 51 176 41 165 54 144 58 149 52 118 62 111 56 96 65Z') +
      rim('M34 63 62 76 46 72ZM79 26 108 45 99 43ZM134 35 178 15 165 26ZM195 68 224 57 202 74Z'),
  };
  if (hair === 4) {
    const curl = (x, y, r) => group(
      base('M-17 9Q-26 -9 -10 -17Q10 -28 18 -8Q24 9 12 15Q1 22 -11 14') +
      low('M-17 -5Q-21 9 -6 16Q10 20 18 4Q6 16 -1 8Q-10 2 -4 -4Q-18 -1 -11 8Q-19 2 -17 -5') +
      high('M-17 -3Q-14 -20 6 -16L1 -13Q11 -13 11 -7Q-7 -12 -17 -3'),
    `transform="translate(${x} ${y}) scale(${r})"`);
    return {
      back: pair(curl(50,107,1) + curl(45,78,1.2) + curl(63,54,1.3) + curl(92,39,1.25)) + curl(125,32,1.2),
      front: temple + fill('M51 81 88 30 158 27 204 75 195 102 131 66 61 103Z', shadow) +
        curl(63,84,1) + curl(187,80,1.05) + curl(83,63,1.12) + curl(127,46,1.24) +
        curl(164,56,1.08) + curl(99,67,.85) + curl(144,65,1.1) + curl(117,76,.81),
    };
  }
  if (hair === 5 || hair === 6) {
    const buns = hair === 6;
    const bun = base('M83 45C82 0 19 7 19 49Q12 75 52 81Z') +
      high('M30 66Q19 24 65 22Q34 33 29 51L39 43Z') +
      line('M24 64Q18 45 29 34M40 71Q45 37 72 32', shadow, 2) + rim('M39 71 74 32 79 38 48 77Z');
    const braid = group(Array.from({length: 9}, (_, i) =>
      group(shape('M-11 -9Q-18 2 1 14Q19 1 10 -9L1 -3Z', color, 1.5) +
        low('M-10 -5 5 9 1 13 -9 3ZM4 -3 11 -7 10 -1 6 6Z') +
        high('M-8 -4 -2 -1 1 4 -7 1Z') + (i % 4 === 3 ? line('M-9 3 3 11', neon, 4) : ''),
      `transform="translate(${44 + Math.sin(i / 2) * 6} ${82 + i * 16})"`)).join(''), 'transform="rotate(5 44 82)"');
    return {
      back: pair(buns ? bun : braid) + crown,
      front: pair(base('M128 23Q52 9 50 105L63 99 68 120 75 83Q102 83 128 56') +
        low('M127 37Q109 73 72 71L59 97 66 98 68 117 75 81Q102 83 127 56Z') +
        high('M58 70 66 49 71 51 76 39 80 46 94 36 90 51 78 63 77 55Z') +
        line('M115 30Q79 36 64 87M112 48Q103 67 77 75', shadow, 1.3) +
        rim('M51 100Q55 52 80 36Q60 61 59 88Z') +
        (buns ? shape('M94 56Q63 72 64 113Q59 157 83 173Q63 146 77 102Q78 73 94 56', color, 1.6) +
          high('M68 122Q66 96 78 78L73 99Z') : line('M98 26Q67 37 55 74M105 31Q73 45 62 91', shadow, 3))) +
        fill('M119 23 128 20 137 23 128 26 127 55Z', shadow),
    };
  }
  return {
    back: '',
    front: base('M60 118Q47 24 128 25Q209 24 196 118L187 126 179 85 167 68 149 69 128 74 107 69 89 68 77 85 69 126Z') +
      pair(low('M60 104 72 82 71 91 90 67 77 86 69 124 60 116Z') +
        line('M68 75 77 64M71 78 80 67', light, 2) + rim('M75 46Q89 30 113 30L89 39Z')) +
      high('M86 52Q101 27 147 34L124 37 131 40 99 43 111 44Z'),
  };
}

function accessoryLayer(style, neon) {
  switch (style) {
    case 1:
      return pair(shape('M34 101 49 97 59 104 64 148 58 161 43 161 30 149 27 115Z', '#282643') +
        shape('M30 108 43 107 51 145 47 155 31 150 23 120Z', '#526081') +
        fill('M30 114 37 111 46 145 41 151 31 146 26 122') +
        line('M49 103 56 146 52 157', neon, 3) +
        fill('M35 115 30 133 35 132 38 144 40 126 35 127', neon));
    case 2:
      return pair(shape('M65 110Q95 104 120 113L117 133Q104 148 77 140Q66 134 65 110Z', 'url(#glass)', 2.4) +
        line('M64 113 56 110M119 117 128 116', ink, 3.6) +
        line('M69 112 82 110', neon, 2.5) + fill('M72 127 72 116 78 114Z', 'white'));
    case 3:
      return shape('M56 105 106 105 128 109 150 105H200L194 133 173 141 142 137 128 125 114 137 83 141 62 133Z', 'url(#visor)') +
        pair(line('M59 111 99 111 128 116', neon, 3) +
          fill('M72 116 92 116 112 132 98 133M92 116 97 116 113 129', '#fff') +
          line('M64 126 78 135 105 133', neon, 1));
    case 4:
      return pair(line('M54 140 59 139M56 145 61 144M62 151V170', ink, 5) +
        line('M54 140 59 139M56 145 61 144M62 151V170', '#c1c7e4', 2) +
        shape('M62 158 68 166 62 181 56 166Z', neon, 1.5));
    case 5:
      return pair(fill('M72 135 88 143 80 143 84 151 72 142Z') +
        fill('M74 145 86 155 76 151Z', neon) + line('M75 139 81 142', neon, 1.5));
    default: return '';
  }
}

export function avatarSvg(options, { transparent = false } = {}) {
  const selected = {};
  for (const [key, choices] of Object.entries(avatarOptions)) {
    const value = options?.[key];
    const index = Number.isInteger(value) && value >= 0 && value < choices.length ? value : defaultAvatar[key];
    selected[key] = choices[index].color ? choices[index] : index;
  }
  const { skin, hairColor, eyeColor, eyes, accessory, outfit, background } = selected;
  const neon = background.color;
  selected.neon = neon;
  const headband = accessory === 1 ? pair(line('M43 127Q26 27 128 23', ink, 10) +
    line('M43 127Q26 27 128 23', '#637594', 4) + line('M43 127Q32 80 54 57', neon, 2)) : '';
  const { back, front } = hairstyle(selected);
  const portrait = headband + back + shoulders(outfit, skin, neon) + face(selected) + front + accessoryLayer(accessory, neon);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768" viewBox="0 0 256 256" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <clipPath id="eye">${fill(eyeShapes[eyes])}</clipPath>
      <linearGradient id="hair" x2=".25" y2="1">
        <stop stop-color="${hairColor.light}"/><stop offset=".32" stop-color="${hairColor.color}"/><stop offset="1" stop-color="${hairColor.shadow}"/>
      </linearGradient>
      <linearGradient id="iris" x2="0" y2="1">
        <stop offset=".1" stop-color="${ink}"/><stop offset=".76" stop-color="${eyeColor.color}"/><stop offset="1" stop-color="#fff"/>
      </linearGradient>
      <radialGradient id="blush"><stop stop-color="#ff5164" stop-opacity=".42"/><stop offset="1" stop-color="#ff5164" stop-opacity="0"/></radialGradient>
      <linearGradient id="glass" x2=".4" y2="1"><stop stop-color="#211542" stop-opacity=".4"/><stop offset="1" stop-color="${neon}" stop-opacity=".15"/></linearGradient>
      <linearGradient id="visor" x2="0" y2="1"><stop stop-color="#050825"/><stop offset=".65" stop-color="#253251"/><stop offset="1" stop-color="${neon}"/></linearGradient>
    </defs>
    ${transparent ? '' : backdrop(neon)}
    ${group(portrait, 'transform="rotate(-3 128 125)"')}
  </svg>`;
}

export function avatarSource(options, transparent = false) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(avatarSvg(options, { transparent }));
}
