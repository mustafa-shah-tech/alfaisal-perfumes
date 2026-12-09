import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// Hand-drawn against the client artwork's 1536-square coordinate system.
const markBox = '470 166 586 654';
const crown = 'M768 178L825 231L863 249L825 306L759 305L756 217L728 244L744 304L710 307L672 249L709 232L712 245L691 254L714 300L729 297L712 232Z M825 232L802 296L819 300L845 253L823 245Z';
const paths = [
  crown,
  'M703 331C726 314 810 314 832 331Q835 335 830 335H706Q700 335 703 331Z',
  'M691 350H844Q848 350 848 354V356Q848 359 844 359H691Q687 359 687 356V354Q687 350 691 350Z',
  'M698 374L778 554Q755 572 727 588C700 601 664 596 630 608C578 625 557 669 536 711C525 735 529 748 547 760C587 787 653 782 711 752C671 787 622 805 575 802C517 798 479 767 481 721C482 686 498 657 527 637C503 667 494 700 515 732L698 374Z M670 454L572 638C605 603 641 589 686 585Q708 583 724 579L670 454Z',
  'M777 385H1014L1022 467Q1023 477 1018 475Q1015 474 1012 463C994 411 955 392 893 393H856C852 423 855 474 857 510C836 519 817 529 802 540L803 469C803 429 798 395 777 385Z',
  'M621 622C676 645 723 624 781 583C850 534 903 502 950 506C989 509 1023 528 1044 547C1009 525 977 509 933 516C886 524 845 557 802 591C733 647 688 661 621 622Z',
  'M705 668C761 662 804 634 850 593C901 548 944 522 990 524C1012 525 1031 535 1044 547C1005 528 974 534 936 555C905 571 880 599 858 622C914 626 962 635 982 589V689Q980 693 978 686C963 637 921 630 857 633C855 675 855 726 858 758C861 784 878 798 909 808H746C773 799 793 780 790 753C787 731 767 692 754 662C737 666 722 669 705 668Z',
];
const reduced = [
  'M768 178L836 236L812 294H724L700 236Z M768 216L741 242L752 271H784L795 242Z',
  'M715 314H821V344H715Z',
  'M697 373L790 559L741 590C697 608 642 600 596 642C572 663 551 699 538 725C519 765 587 790 673 764C690 759 706 752 721 745C679 789 625 807 572 806C494 805 463 753 485 701C493 679 507 658 527 646C514 677 507 691 513 720L697 373Z M674 467L597 610C626 585 665 573 717 569L674 467Z',
  'M780 382H1024L1030 475H1007C987 434 952 420 901 420H867V503L811 534V463C811 428 805 399 780 382Z',
  'M630 629C690 641 734 615 791 575C866 521 946 471 1045 546C972 514 910 548 825 615C769 658 728 677 693 686C756 683 811 650 867 608C920 569 975 536 1045 546C990 548 933 585 892 624C924 627 956 623 976 602H994V697H974C952 669 922 659 867 663V752C867 774 883 788 911 798V810H752V798C778 786 795 772 795 749V688C740 703 682 703 630 629Z',
];

const gold = '#CBA044';
const ink = '#14110F';
const champagne = '#E0BF70';
const deepGold = '#78531F';
const metallic = '<linearGradient id="gold" x1="530" x2="995" y1="178" y2="808" gradientUnits="userSpaceOnUse"><stop stop-color="#F0D794"/><stop offset=".38" stop-color="#CBA044"/><stop offset=".68" stop-color="#E0BF70"/><stop offset="1" stop-color="#A47427"/></linearGradient>';
const svg = (viewBox, title, content) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img"><title>${title}</title>${content}</svg>\n`;
const geometry = (outlines, fill) => `<g fill="${fill}" fill-rule="evenodd">${outlines.map((d) => `<path d="${d}"/>`).join('')}</g>`;
const mark = (fill, simplified = false) => geometry(simplified ? reduced : paths, fill);
const fittedMark = (x, y, height, fill, simplified) =>
  `<g transform="translate(${x} ${y}) scale(${(height / 654).toFixed(5)}) translate(-470 -166)">${mark(fill, simplified)}</g>`;

// Outlined serif lettering, drawn separately from the AF. Shared cap height is 70 units.
const letters = {
  A: [68, 'M32 0H35L59 60Q63 68 69 68V70H43V68Q53 68 49 59L43 43H20L14 59Q10 68 21 68V70H0V68Q7 68 11 59Z M31 13L22 39H42Z'],
  L: [58, 'M1 0H29V2Q20 2 20 11V65H32Q48 65 55 47H57L53 70H1V68Q10 68 10 60V10Q10 2 1 2Z'],
  F: [58, 'M1 0H55V18H53Q50 4 32 4H20V32H31Q43 32 45 22H47V46H45Q43 36 31 36H20V60Q20 68 31 68V70H1V68Q10 68 10 60V10Q10 2 1 2Z'],
  I: [30, 'M1 0H29V2Q20 2 20 10V60Q20 68 29 68V70H1V68Q10 68 10 60V10Q10 2 1 2Z'],
  S: [51, 'M44 1H46V21H44C40 8 33 3 24 3C15 3 10 8 10 15C10 25 19 30 28 34C42 41 49 45 49 56C49 66 41 72 27 72C17 72 10 68 7 68L4 71H2V49H4C8 62 15 69 27 69C35 69 40 64 40 58C40 50 34 46 22 40C10 34 3 29 3 19C3 6 13 -2 25 -2C34 -2 39 2 42 2Z'],
  P: [57, 'M1 0H30C46 0 55 8 55 20C55 33 45 41 28 41H20V60Q20 68 30 68V70H1V68Q10 68 10 60V10Q10 2 1 2Z M20 4V37H28C39 37 45 31 45 20C45 9 39 4 28 4Z'],
  E: [58, 'M1 0H53V18H51Q48 4 32 4H20V32H30Q41 32 43 22H45V46H43Q41 36 30 36H20V66H34Q48 66 55 50H57L54 70H1V68Q10 68 10 60V10Q10 2 1 2Z'],
  R: [65, 'M1 0H30C46 0 55 7 55 19C55 29 49 35 39 38L54 59Q60 68 65 68V70H51L30 40H20V60Q20 68 29 68V70H1V68Q10 68 10 60V10Q10 2 1 2Z M20 4V36H27C39 36 45 30 45 19C45 9 39 4 28 4Z'],
  U: [68, 'M1 0H30V2Q20 2 20 11V45Q20 67 38 67Q56 67 56 45V11Q56 2 46 2V0H67V2Q60 2 60 11V45Q60 72 36 72Q10 72 10 46V11Q10 2 1 2Z'],
  M: [83, 'M0 0H20L43 53L64 0H82V2Q74 2 74 12V60Q74 68 83 68V70H55V68Q64 68 64 60V11L40 70H38L13 12V60Q13 68 23 68V70H0V68Q9 68 9 60V12Q9 2 0 2Z'],
  '-': [25, 'M2 36H23V42H2Z'],
};

function wordLine(word, x, y, width, spacing) {
  let advance = 0;
  const glyphs = [...word].map((letter) => {
    const [width, outline] = letters[letter];
    const glyph = `<path transform="translate(${advance})" d="${outline}"/>`;
    advance += width + spacing;
    return glyph;
  });
  return `<g transform="translate(${x} ${y}) scale(${width / (advance - spacing)})">${glyphs.join('')}</g>`;
}

function wordmark(x, y, width, fill) {
  return `<g fill="${fill}" fill-rule="evenodd">${wordLine('AL-FAISAL', x, y, width, 8)}${wordLine('PERFUMES', x + width * .15, y + width * .184, width * .7, 49)}</g>`;
}

const divider = '<path d="M0 12L77 10Q81 12 77 14Z M177 12L100 10Q96 12 100 14Z M88.5 1C89 6 95 9 95 14C95 18 89 20 88.5 24C88 20 82 18 82 14C82 9 88 6 88.5 1Z"/>';
const tile = (radius, markHeight, fill) =>
  `<rect width="512" height="512" rx="${radius}" fill="${ink}"/>${fittedMark((512 - markHeight * 586 / 654) / 2, (512 - markHeight) / 2, markHeight, fill)}`;

const root = 'public/brand';
for (const folder of ['logos', 'icons', 'social', 'patterns']) await mkdir(`${root}/${folder}`, { recursive: true });
async function exportAsset(name, source, width, height) {
  await writeFile(`${root}/${name}.svg`, source);
  if (width) await render(source, width, height).toFile(`${root}/${name}.png`);
}
function render(source, width, height = width) {
  // Rasterize oversize so thin edges stay antialiased in the 16 px PNG.
  return sharp(Buffer.from(source), { density: 288 }).resize(width, height, { fit: 'fill' }).png();
}

for (const [name, fill, defs] of [
  ['monogram', 'url(#gold)', metallic], ['monogram-gold', gold, ''],
  ['monogram-black', '#000000', ''], ['monogram-white', '#FFFFFF', ''],
  ['monogram-dark-surface', champagne, ''], ['monogram-light-surface', deepGold, ''],
]) {
  await exportAsset(`logos/${name}`, svg(markBox, 'Al-Faisal AF monogram', `<defs>${defs}</defs>${mark(fill)}`), 918, 1024);
}
await exportAsset('logos/monogram-small', svg(markBox, 'Al-Faisal AF small monogram', mark(champagne, true)), 459, 512);
await exportAsset('logos/wordmark', svg('0 0 580 162', 'Al-Faisal Perfumes wordmark', wordmark(10, 7, 560, deepGold)), 1160, 324);
await exportAsset('logos/horizontal', svg('0 0 850 230', 'Al-Faisal Perfumes', fittedMark(12, 7, 216, deepGold) + wordmark(236, 47, 600, ink)), 1700, 460);
await exportAsset('logos/stacked', svg('0 0 680 580', 'Al-Faisal Perfumes', `<defs>${metallic}</defs>${fittedMark(170, 16, 380, 'url(#gold)')}${wordmark(20, 424, 640, champagne)}`), 1020, 870);
await exportAsset('icons/square', svg('0 0 512 512', 'Al-Faisal brand icon', `<defs>${metallic}</defs>${tile(84, 364, 'url(#gold)')}`), 512);
await exportAsset('social/profile', svg('0 0 512 512', 'Al-Faisal social avatar', tile(0, 342, champagne)), 1024);
await exportAsset('patterns/divider', svg('0 0 177 24', 'Al-Faisal ornamental divider', `<g fill="${gold}">${divider}</g>`));
const waves = '<path d="M-50 98C30 121 73 80 117 53C159 27 198 23 250 56M-50 106C31 134 76 94 124 64C167 38 204 37 250 60M-50 119C35 145 82 105 131 75C174 49 211 50 250 67"/>';
await exportAsset('patterns/ribbon', svg('0 0 260 160', 'Al-Faisal ribbon texture', `<g transform="translate(45 5)" fill="none" stroke="${champagne}" stroke-opacity=".27" stroke-width="1">${waves}</g>`));
const share = svg('0 0 1200 630', 'Al-Faisal Perfumes social sharing card',
  `<defs>${metallic}<radialGradient id="surface"><stop stop-color="#302519"/><stop offset="1" stop-color="${ink}"/></radialGradient></defs>
  <rect width="1200" height="630" fill="url(#surface)"/>
  <g fill="none" stroke="${champagne}" stroke-opacity=".15" stroke-width=".65">
    <g transform="translate(-360 110) rotate(-25) scale(2.7)">${waves}</g>
    <g transform="translate(1560 520) rotate(155) scale(2.7)">${waves}</g>
  </g>
  <path fill="none" stroke="${champagne}" stroke-opacity=".5" d="M69 37H1131Q1131 68 1163 69V561Q1131 562 1131 593H69Q69 562 37 561V69Q69 68 69 37Z"/>
  ${fittedMark(466, 83, 300, 'url(#gold)')}
  ${wordmark(315, 405, 570, champagne)}
  <g transform="translate(511.5 546)" fill="${gold}">${divider}</g>`);
await exportAsset('social/open-graph', share, 1200, 630);

const favicon = svg('0 0 654 654', 'Al-Faisal favicon',
  `<rect width="654" height="654" rx="108" fill="${ink}"/>${fittedMark(55, 28, 596, champagne, true)}`);
await exportAsset('icons/favicon', favicon);
const faviconSizes = [16, 32, 48];
const frames = await Promise.all(faviconSizes.map((size) => render(favicon, size).toBuffer()));
await Promise.all(faviconSizes.slice(0, 2).map((size, i) => writeFile(`${root}/icons/favicon-${size}x${size}.png`, frames[i])));
const ico = Buffer.alloc(6 + 16 * frames.length);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(frames.length, 4);
let offset = ico.length;
frames.forEach((frame, i) => {
  const entry = 6 + 16 * i;
  ico[entry] = ico[entry + 1] = faviconSizes[i];
  ico.writeUInt16LE(1, entry + 4);
  ico.writeUInt16LE(32, entry + 6);
  ico.writeUInt32LE(frame.length, entry + 8);
  ico.writeUInt32LE(offset, entry + 12);
  offset += frame.length;
});
await writeFile('public/favicon.ico', Buffer.concat([ico, ...frames]));
const appIcon = svg('0 0 512 512', 'Al-Faisal application icon', tile(0, 350, champagne));
await exportAsset('icons/app', appIcon);
for (const [name, size] of [['apple-touch-icon', 180], ['icon-192', 192], ['icon-512', 512]]) {
  await render(appIcon, size).toFile(`${root}/icons/${name}.png`);
}
await exportAsset('icons/icon-maskable', svg('0 0 512 512', 'Al-Faisal maskable application icon', tile(0, 280, champagne)), 512);
