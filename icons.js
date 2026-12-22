/**
 * Hand-drawn inline SVG icons.
 */

const ic = (body, cls = '') =>
  `<svg class="hd ${cls}" viewBox="0 0 40 40" fill="none" stroke="#4b3325" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const CUP_BODY = `<path d="M9 17.2c0-.7.4-1.1 1.1-1.1h17.7c.7 0 1.1.5 1 1.2l-1.5 9.4c-.5 2.6-2.6 4.4-5.2 4.4h-6.4c-2.6 0-4.8-1.9-5.2-4.5z" fill="#fdf6ea"/><path d="M28.8 19.4c3.7-.7 5.2 1.7 4.3 3.9-.8 1.9-2.9 2.7-5.4 2.4"/><path d="M5.6 32.6c6.4 1.5 22.1 1.6 29 -.3"/>`;
const ICON = {
  hot: ic(
    `${CUP_BODY}<path d="M15 12.4c-1.7-1.8 1.4-3.1 0-5.3M21.2 12.4c-1.7-1.8 1.4-3.1 0-5.3" stroke-width="1.8"/><path d="M11.2 18.6c3 .8 11 .9 16-.2" stroke="#e9a7a2" stroke-width="1.6"/>`,
  ),
  iced: ic(
    `<path d="M11.6 10.6h16.9l-2.2 22.1c-.2 1.4-1.3 2.4-2.7 2.4h-7.1c-1.4 0-2.5-1-2.7-2.4z" fill="#e8f4f9"/><path d="M13.4 18.4h13.3l-1.4 14.1c-.1.9-.8 1.5-1.7 1.5h-7.2c-.9 0-1.6-.6-1.7-1.5z" fill="#8a5a3c" stroke="none"/><rect x="15" y="19.6" width="5" height="5" rx="1.2" fill="#f4fbff" stroke-width="1.5" transform="rotate(-10 17.5 22)"/><rect x="20.6" y="23.2" width="5" height="5" rx="1.2" fill="#f4fbff" stroke-width="1.5" transform="rotate(12 23 25.6)"/><path d="M11.6 10.6h16.9l-2.2 22.1c-.2 1.4-1.3 2.4-2.7 2.4h-7.1c-1.4 0-2.5-1-2.7-2.4z"/><path d="M22.6 14.2l4.4-9.4" stroke="#88a57a" stroke-width="3.4"/><path d="M22.6 14.2l4.4-9.4" stroke-width="1"/>`,
  ),
  ice: ic(
    `<path d="M6.8 18l9.2-3.1 9.1 3.1v9.1l-9.1 3.5-9.2-3.5z" fill="#e6f5fd"/><path d="M6.8 18l9.2 3.1 9.1-3.1M16 21.1v9.4" stroke-width="1.6"/><path d="M20.4 9.3l6.4-2.1 6.5 2.3v6.4l-6.5 2.3-6.4-2.3z" fill="#f4fbff"/><path d="M20.4 9.3l6.4 2.2 6.5-2M26.8 11.5v6.3" stroke-width="1.5"/><path d="M9.6 20.6l2.6-.9" stroke="#fff" stroke-width="1.8"/>`,
  ),
  grind: ic(
    `<path d="M10.8 5.8h18.4l-4.6 10.3h-9.2z" fill="#eef5f8"/><ellipse cx="17" cy="10.6" rx="1.8" ry="1.3" fill="#6b4430" stroke="none"/><ellipse cx="21.6" cy="12.2" rx="1.8" ry="1.3" fill="#6b4430" stroke="none"/><ellipse cx="20.6" cy="8.4" rx="1.8" ry="1.3" fill="#6b4430" stroke="none"/><rect x="12.4" y="16.1" width="15.2" height="13.8" rx="3.2" fill="#e0875a"/><circle cx="23.8" cy="21" r="1.7" fill="#fbf3e2" stroke-width="1.4"/><path d="M18.4 29.9v3.4h3.2v-3.4"/><path d="M8.6 34.8c6 .9 16.6.9 22.8 0"/>`,
  ),
  shot: ic(
    `<path d="M7.4 7.6c6.6-.6 14.6-.6 21 0" stroke-width="3"/><path d="M16 8.6v8.2M21.2 8.6v9.6" stroke="#6b4430" stroke-width="2.4"/><path d="M9.8 21.8h16.6l-1.4 7.5c-.4 2-2.1 3.4-4.1 3.4H15c-2 0-3.7-1.4-4.1-3.4z" fill="#fdf6ea"/><ellipse cx="18.1" cy="22.3" rx="7.4" ry="1.5" fill="#6b4430" stroke-width="1.4"/><path d="M26.2 24.2c3-.4 3.9 1.4 3.2 2.9-.6 1.2-2 1.7-3.8 1.5"/><path d="M8 34.4c5.2 1 15.4 1 20.4-.2"/>`,
  ),
  steam: ic(
    `<path d="M12 14.2h13.2l1.7 18.4c.1 1-.7 1.8-1.7 1.8H12.3c-1 0-1.8-.8-1.7-1.8z" fill="#dcd8cf"/><path d="M12 14.2l-3.2-2.6"/><path d="M26 18.2c4.1 0 4.6 7.1.6 8.5"/><path d="M15.2 10.2c-1.9-2 1.5-3.4 0-6M20.6 10.2c-1.9-2 1.5-3.4 0-6" stroke-width="1.8"/><circle cx="29" cy="7.6" r="3" fill="#fffaf0" stroke-width="1.6"/><circle cx="33" cy="11.6" r="2.2" fill="#fffaf0" stroke-width="1.4"/><path d="M13.4 22c.2 3 .4 6 .9 8.6" stroke="#fff" stroke-width="1.6"/>`,
  ),
  foam: ic(
    `${CUP_BODY}<path d="M8.8 17.4c-1.6-3.6 2-6.2 4.6-4.6.9-3.1 5.6-3.7 7.2-.8 2.8-1.7 6.7.5 5.7 3.9 1.9.4 2.3 1.7 2 2.6" fill="#fffdf6"/><circle cx="15.6" cy="14.6" r=".9" fill="#8a5a3c" stroke="none"/><circle cx="21.4" cy="13.4" r=".9" fill="#8a5a3c" stroke="none"/>`,
  ),
  pour: ic(
    `<path d="M5 24.2h15.2l-1.3 6.6c-.4 1.9-2 3.2-4 3.2h-4.5c-2 0-3.6-1.3-4-3.2z" fill="#fdf6ea"/><path d="M13.6 23.6c0-4 .6-7.2 2.6-9.8" stroke="#fffaf0" stroke-width="3.6"/><path d="M13.6 23.6c0-4 .6-7.2 2.6-9.8" stroke-width=".9"/><g transform="rotate(-38 26 14)"><path d="M20 6.6h11.2l1.4 15c.1.9-.6 1.6-1.5 1.6H20.3c-.9 0-1.6-.7-1.5-1.6z" fill="#dcd8cf"/><path d="M20 6.6l-2.7-2.3"/><path d="M31.4 10c3.2.2 3.4 5.6.4 6.6"/></g>`,
  ),
  water: ic(
    `<path d="M8.8 30.2c-1-8.2 3.2-14.2 11.2-14.2s12.2 6 11.2 14.2z" fill="#86bfae"/><path d="M7.4 30.4c8.2 1 17.2 1 25.2 0" stroke-width="2.6"/><path d="M14.2 16.4c0-4.2 2.8-6.4 5.8-6.4s5.8 2.2 5.8 6.4"/><path d="M30.6 21.8c2.8-1 4.8-3.4 5.4-6.4"/><path d="M35.2 19.8c-1 1.8-1 3.2 0 3.8 1-.6 1-2 0-3.8z" fill="#bfe3f0" stroke-width="1.4"/><path d="M13.6 21.6c1-1.6 2.6-2.6 4.4-3" stroke="#e8f6f2" stroke-width="1.8"/>`,
  ),
  trash: ic(
    `<path d="M10.2 12.2h19.6l-1.9 19.9c-.1 1.4-1.3 2.5-2.7 2.5H14.8c-1.4 0-2.6-1.1-2.7-2.5z" fill="#cfcac0"/><path d="M7.8 11.6c7.2-1.1 17.2-1.1 24.4 0" stroke-width="2.6"/><path d="M16.8 7.6h6.4"/><path d="M16.2 16.4l.6 14M20 16.4v14M23.8 16.4l-.6 14" stroke-width="1.5"/>`,
  ),
  serve: ic(
    `<path d="M8 28c0-7 5-12.4 12-12.4S32 21 32 28z" fill="#f2c75a"/><path d="M5.4 28.6c9.6 1.4 19.6 1.4 29.2 0" stroke-width="2.6"/><path d="M20 15.6v-3.2"/><circle cx="20" cy="10.6" r="2" fill="#f2c75a"/><path d="M12.8 23.2c.8-2.6 2.6-4.3 5-5.1" stroke="#fff6da" stroke-width="1.8"/>`,
  ),
  brew: ic(
    `<path d="M20 4.8c2.1 5 9.1 8 9.1 17 0 6.2-4.1 11.2-9.1 11.2s-9.1-5-9.1-11.2c0-4.5 2.5-7 4-9 .5 3 2 4.6 3.6 5.1 0-5.1-1.6-8.6 1.5-13.1z" fill="#f2a35a"/><path d="M20 21.8c1.5 2 4 3 4 6.1 0 2.5-2 4-4 4s-4-1.5-4-4c0-2 1.2-3 2-4.1.4 1.2 1 1.7 2 2z" fill="#f6dd8f"/>`,
  ),
  tables: ic(
    `<ellipse cx="20" cy="17" rx="14.4" ry="4.6" fill="#d9aa78"/><path d="M20 21.6v11.4M13.2 34.6c4.2-1.4 9.6-1.4 13.6 0"/><path d="M15.6 12.4h4.2l-.5-4.2h-3.2z" fill="#86bfae" stroke-width="1.6"/><path d="M17.7 8.2V5" stroke="#6f8f5a" stroke-width="1.6"/><circle cx="17.7" cy="4" r="1.8" fill="#e9a7a2" stroke-width="1.3"/>`,
  ),
  tamper: ic(
    `<circle cx="19" cy="21" r="13" fill="#fbf3e2"/><circle cx="19" cy="21" r="8.6" fill="#e9a7a2"/><circle cx="19" cy="21" r="4" fill="#fbf3e2"/><path d="M19 21l12-12"/><path d="M27.2 8.6h4.4v4.4" stroke-width="2"/>`,
  ),
  music: ic(
    `<path d="M15.2 28.4V10.2l14.2-3.6v17.2"/><path d="M15.2 15.4l14.2-3.6"/><ellipse cx="11.8" cy="28.6" rx="4.2" ry="3.3" fill="#a98bb5"/><ellipse cx="26" cy="24.2" rx="4.2" ry="3.3" fill="#a98bb5"/>`,
  ),
  jar: ic(
    `<path d="M11 12.2h18v17.6c0 2.6-2 4.6-4.6 4.6h-8.8c-2.6 0-4.6-2-4.6-4.6z" fill="#e6f3f8"/><rect x="9.8" y="7.8" width="20.4" height="5" rx="2" fill="#d9aa78"/><ellipse cx="16.6" cy="29.6" rx="4" ry="1.8" fill="#f2c75a" stroke-width="1.5"/><ellipse cx="23.4" cy="27.4" rx="4" ry="1.8" fill="#f2c75a" stroke-width="1.5"/><ellipse cx="19" cy="25" rx="4" ry="1.8" fill="#f2c75a" stroke-width="1.5"/><path d="M20 20.6c-2.6-1.8-3.2-3.4-2-4.2 1-.6 1.8 0 2 .7.2-.7 1-1.3 2-.7 1.2.8.6 2.4-2 4.2z" fill="#e57f7f" stroke-width="1.2"/>`,
  ),
  heart: ic(
    `<path d="M20 33.2C9.2 25.4 5 19.2 7.6 13.6c2.3-4.9 8.8-5 12.4 0 3.6-5 10.1-4.9 12.4 0 2.6 5.6-1.6 11.8-12.4 19.6z" fill="#e57f7f"/><path d="M12 14.6c1-1.6 2.6-2.2 4-2" stroke="#fff" stroke-width="1.6"/>`,
    'heart',
  ),
  heartOff: ic(
    `<path d="M20 33.2C9.2 25.4 5 19.2 7.6 13.6c2.3-4.9 8.8-5 12.4 0 3.6-5 10.1-4.9 12.4 0 2.6 5.6-1.6 11.8-12.4 19.6z" stroke-opacity=".35" stroke-dasharray="3 3"/>`,
    'heart',
  ),
  check: ic(`<path d="M8 21.4l7.2 7 16.8-16.6" stroke="#5f8f4f" stroke-width="3.4"/>`, 'mini'),
  arrow: ic(`<path d="M12.4 9.6l15 10.4-15 10.4z" fill="#f0b04a"/>`, 'mini'),
  dot: ic(`<circle cx="20" cy="20" r="3.4" fill="#4b3325" stroke="none" opacity=".45"/>`, 'mini'),
  sound: ic(
    `<path d="M7 16.2h6l8.2-6.6v20.8L13 23.8H7z" fill="#f6dd8f"/><path d="M26.2 14.2c2.6 3.1 2.6 8.6 0 11.6M30.4 10.6c4.6 5.1 4.6 13.7 0 18.8"/>`,
  ),
  mute: ic(
    `<path d="M7 16.2h6l8.2-6.6v20.8L13 23.8H7z" fill="#e2d6c0"/><path d="M26.4 15.2l7.6 9.6M34 15.2l-7.6 9.6" stroke="#d8705c" stroke-width="2.6"/>`,
  ),
  warn: ic(
    `<circle cx="20" cy="20.4" r="14" fill="#f6c3b8"/><path d="M20 11.8v10.2" stroke-width="3"/><circle cx="20" cy="28" r="1.8" fill="#4b3325" stroke="none"/>`,
    'mini',
  ),
  happy: ic(
    `<circle cx="20" cy="20" r="15" fill="#fbe3c8"/><ellipse cx="11.6" cy="23.4" rx="3" ry="2" fill="#f2a0a0" stroke="none"/><ellipse cx="28.4" cy="23.4" rx="3" ry="2" fill="#f2a0a0" stroke="none"/><path d="M12.4 17.4c1.2-1.8 3.3-1.8 4.5 0M23.1 17.4c1.2-1.8 3.3-1.8 4.5 0"/><path d="M14.4 23.2c3 4.2 8.2 4.2 11.2 0"/>`,
  ),
  love: ic(
    `<circle cx="20" cy="20" r="15" fill="#fbe3c8"/><ellipse cx="11.6" cy="24" rx="3.2" ry="2.1" fill="#f2a0a0" stroke="none"/><ellipse cx="28.4" cy="24" rx="3.2" ry="2.1" fill="#f2a0a0" stroke="none"/><path d="M14.4 19.4c-2.6-1.8-3.2-3.4-2-4.2 1-.6 1.8 0 2 .7.2-.7 1-1.3 2-.7 1.2.8.6 2.4-2 4.2zM25.6 19.4c-2.6-1.8-3.2-3.4-2-4.2 1-.6 1.8 0 2 .7.2-.7 1-1.3 2-.7 1.2.8.6 2.4-2 4.2z" fill="#e57f7f" stroke-width="1.3"/><path d="M14 23.4c2.6 5.4 9.4 5.4 12 0z" fill="#c0605a" stroke-width="1.8"/>`,
  ),
  angry: ic(
    `<circle cx="20" cy="20" r="15" fill="#f6c3b8"/><path d="M11 13.4l6.2 2.6M29 13.4l-6.2 2.6"/><circle cx="14.6" cy="19.4" r="1.7" fill="#4b3325" stroke="none"/><circle cx="25.4" cy="19.4" r="1.7" fill="#4b3325" stroke="none"/><path d="M14.6 28.2c3-3 7.8-3 10.8 0"/><path d="M31 6.6l2.4 2.4M34 5.6l-.4 3.4M35.4 9.4l-3 .6" stroke="#d8705c" stroke-width="1.8"/>`,
  ),
  sad: ic(
    `<circle cx="20" cy="20" r="15" fill="#fbe3c8"/><path d="M12.4 15.6l4-1.4M27.6 15.6l-4-1.4" stroke-width="1.8"/><circle cx="14.8" cy="19.4" r="1.7" fill="#4b3325" stroke="none"/><circle cx="25.2" cy="19.4" r="1.7" fill="#4b3325" stroke="none"/><path d="M15 27.4c2.8-2.4 7.2-2.4 10 0"/><path d="M27.2 22.4c-1.2 2.2-1.2 3.6 0 4.2 1.2-.6 1.2-2 0-4.2z" fill="#bfe3f0" stroke-width="1.3"/>`,
  ),
  logo: ic(
    `${CUP_BODY}<path d="M14.6 12.4c-1.7-1.8 1.4-3.1 0-5.3M20.6 12.4c-1.7-1.8 1.4-3.1 0-5.3M26.4 12c-1.4-1.6 1.2-2.6 0-4.4" stroke-width="1.8"/><path d="M30.6 30.6c1.4-3.6 4.4-5.4 7.4-5.4-.6 3.6-3.4 6-7.4 5.4z" fill="#a9c49a" stroke-width="1.6"/><path d="M11.4 18.6c3 .8 11 .9 16-.2" stroke="#e9a7a2" stroke-width="1.6"/>`,
  ),
  spilled: ic(
    `<path d="M4.6 31.4c4-1.6 9-1 12.4.2 4.6 1.6 10.6 1.4 15.6-.4 2.2-.8 3.4 1.6 1 2.6-6.4 2.4-23.2 2.6-29.4.4-1.4-.6-1.2-2.2.4-2.8z" fill="#8a5a3c" stroke-width="1.6"/><g transform="rotate(-70 20 22)"><path d="M11 15.6h17.4l-1.5 9.4c-.5 2.6-2.6 4.4-5.2 4.4h-6.2c-2.6 0-4.8-1.9-5.2-4.5z" fill="#fdf6ea"/><path d="M28.2 18c3.6-.6 5 1.6 4.2 3.8-.8 1.8-2.8 2.6-5.2 2.3"/></g><path d="M25.6 12.6l3.6-2.4M28 15.6l4.2-.6" stroke-width="1.6"/>`,
  ),
  w_sunny: ic(
    `<circle cx="20" cy="20" r="7.5" fill="#f6dd8f"/><path d="M20 5.5v4M20 30.5v4M5.5 20h4M30.5 20h4M9.6 9.6l2.8 2.8M27.6 27.6l2.8 2.8M9.6 30.4l2.8-2.8M27.6 12.4l2.8-2.8" stroke="#e0a040"/><path d="M16.4 18.6c.6-1.6 1.8-2.6 3.4-3" stroke="#fff" stroke-width="1.6"/>`,
  ),
  w_rainy: ic(
    `<path d="M10.4 24.6c-3.8 0-5.6-3-4.6-5.8.8-2.4 3.2-3.4 5.2-2.8.6-4.4 4.4-7 8.4-6.4 3.2.4 5.6 2.8 6.2 5.6 3.8-.4 6.8 2 6.6 5.2-.2 2.6-2.4 4.2-4.8 4.2z" fill="#c4ccd6"/><path d="M13 29l-1.6 4M19.6 29l-1.6 4M26.2 29l-1.6 4" stroke="#6a9ac0" stroke-width="2.4"/>`,
  ),
  w_winter: ic(
    `<path d="M20 5v30M7 12.5l26 15M7 27.5l26-15" stroke="#7fb5d8" stroke-width="2.4"/><path d="M16.4 7.4L20 10.6l3.6-3.2M16.4 32.6L20 29.4l3.6 3.2M6.6 17.2l4.6-1.2-1.2-4.6M33.4 22.8l-4.6 1.2 1.2 4.6M10 28.2l1.2-4.6-4.6-1.2M30 11.8l-1.2 4.6 4.6 1.2" stroke="#7fb5d8" stroke-width="1.8"/><circle cx="20" cy="20" r="3" fill="#e8f6ff"/>`,
  ),
  w_night: ic(
    `<path d="M26.6 29.6c-7.6 2.4-15.4-2.6-16.6-10.4-.8-5.4 1.8-10.4 6.2-13-1.8 5.8.6 12.2 6 15.2 3.2 1.8 6.8 2.2 10 1.4-1.2 3-3.4 5.6-5.6 6.8z" fill="#f6dd8f"/><path d="M30 8.6l.9 2.2 2.3.4-1.7 1.6.4 2.3-1.9-1.1-2 1.1.4-2.3-1.6-1.6 2.3-.4z" fill="#fff3c0" stroke-width="1.3"/><circle cx="33" cy="20" r="1" fill="#fff3c0" stroke="none"/>`,
  ),
};
