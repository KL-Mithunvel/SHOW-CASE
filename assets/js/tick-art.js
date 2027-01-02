/* tick-art.js: how Tick looks. Original 1930s-cartoon alarm clock, drawn as inline SVG.
   TickArt.svg(design) -> markup;  TickArt.css -> styles.  Faces and costumes are switched by classes on an ancestor .tk.
   Designs: "bell" (red twin-bell alarm clock), "classic" (the orange one, refined), "pocket" (brass pocket watch). */
(function (global) {
  "use strict";
  var INK = "#2a1a10", uid = 0;
  var DESIGNS = {
    bell:    { body: ["#ff6a52", "#c8281e"], rim: ["#ffffff", "#9aa3ad"], dial: ["#fffdf4", "#f1e3bf"], shoe: "#5a2a1c", lid: "#f1e3bf", top: "bells" },
    classic: { body: ["#ffd06a", "#e8920f"], rim: ["#ffe6a8", "#c98a16"], dial: ["#ff9a45", "#f46a10"], shoe: "#2a1a10", lid: "#ff7a1c", top: "none" },
    pocket:  { body: ["#f7dc8a", "#a8761c"], rim: ["#fff0bd", "#b8862c"], dial: ["#fbfbf7", "#dfe4e2"], shoe: "#23303a", lid: "#e6e9e4", top: "crown" }
  };

  function limb(d) { return '<path class="t-halo" d="' + d + '"/><path class="t-line" stroke-width="3.6" d="' + d + '"/>'; }
  function glove(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><circle class="t-white" r="7.5"/><circle class="t-white" cx="-5.5" cy="-3.5" r="3.4"/>' +
      '<path class="t-line" stroke-width="1.2" d="M-1 -3 L0 2 M3 -2 L3 2"/></g>';
  }
  function shoe(x, c) {
    return '<path d="M' + (x - 12) + ' 158 C' + (x - 13) + ' 148 ' + (x + 2) + ' 146 ' + (x + 7) + ' 151 C' + (x + 12) + ' 153 ' + (x + 12) + ' 158 ' + (x + 9) + ' 159 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M' + (x - 8) + ' 152 q5 -3 9 -2" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6" stroke-linecap="round"/>';
  }
  function grad(id, c, radial) {
    var stops = '<stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/>';
    return radial ? '<radialGradient id="' + id + '" cx=".38" cy=".32" r=".8">' + stops + '</radialGradient>'
                  : '<linearGradient id="' + id + '" x1="0" y1="0" x2=".7" y2="1">' + stops + '</linearGradient>';
  }
  function top(kind, fill) {
    if (kind === "bells") return '<g class="t-bells"><path class="t-line" stroke-width="4" d="M48 38 L38 27 M92 38 L102 27"/>' +
      '<path d="M18 38 C16 20 34 10 48 19 Z" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.4"/>' +
      '<path d="M122 38 C124 20 106 10 92 19 Z" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.4"/>' +
      '<path class="t-line" stroke-width="3" d="M52 20 Q70 6 88 20"/><g class="t-hammer"><path class="t-line" stroke-width="3" d="M70 34 V20"/><circle cx="70" cy="19" r="5" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/></g></g>';
    if (kind === "crown") return '<circle cx="70" cy="19" r="10" fill="none" stroke="' + fill + '" stroke-width="5"/><circle cx="70" cy="19" r="12.6" fill="none" stroke="' + INK + '" stroke-width="1.4"/>' +
      '<rect x="63" y="27" width="14" height="11" rx="3" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/>';
    return "";
  }

  function svg(design) {
    var D = DESIGNS[design] || DESIGNS.bell, id = "tk" + (++uid), marks = "", h, a, r1;
    for (h = 0; h < 12; h++) {
      a = h * Math.PI / 6; r1 = h % 3 === 0 ? 31 : 34;
      marks += '<path d="M' + (70 + r1 * Math.sin(a)).toFixed(1) + ' ' + (82 - r1 * Math.cos(a)).toFixed(1) + ' L' + (70 + 37 * Math.sin(a)).toFixed(1) + ' ' + (82 - 37 * Math.cos(a)).toFixed(1) +
        '" stroke="' + INK + '" stroke-width="' + (h % 3 === 0 ? 2.6 : 1.4) + '" stroke-linecap="round" opacity=".7"/>';
    }
    return '<svg viewBox="0 0 140 170" aria-hidden="true" focusable="false"><defs>' + grad(id + "b", D.body) + grad(id + "r", D.rim) + grad(id + "d", D.dial, true) + '</defs>' +
      '<ellipse class="t-shadow" cx="70" cy="160" rx="42" ry="6" fill="#000" opacity=".22"/>' +
      '<g class="t-legs"><g class="t-leg-l">' + limb("M58 122 C56 134 55 142 54 150") + shoe(50, D.shoe) + '</g>' +
      '<g class="t-leg-r">' + limb("M82 122 C84 134 85 142 86 150") + shoe(88, D.shoe) + '</g></g>' +
      '<g class="t-arm-l">' + limb("M28 90 C14 92 11 104 16 114") + glove(17, 118) + '</g>' +
      '<g class="t-arm-r">' + limb("M112 90 C126 92 129 104 124 114") + glove(123, 118) + '</g>' +
      top(D.top, "url(#" + id + "r)") +
      '<circle cx="70" cy="82" r="48" fill="url(#' + id + 'b)" stroke="' + INK + '" stroke-width="2.6"/>' +
      '<circle cx="70" cy="82" r="41" fill="url(#' + id + 'r)" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<circle cx="70" cy="82" r="38" fill="url(#' + id + 'd)"/>' + marks +
      '<g class="t-hands" opacity=".45"><g class="t-hh"><path d="M70 82 V68" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/></g>' +
      '<g class="t-hm"><path d="M70 82 V58" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/></g></g>' +
      '<path d="M39 68 C43 55 55 47 68 45 C56 52 47 60 44 74 Z" fill="#fff" opacity=".45"/>' +
      '<ellipse cx="44" cy="91" rx="6" ry="4" fill="#ff5a4a" opacity=".45"/><ellipse cx="96" cy="91" rx="6" ry="4" fill="#ff5a4a" opacity=".45"/>' +
      '<g class="t-brows"><path class="t-line t-brow-l" stroke-width="2.2" d="M48 60 Q57 54 65 59"/><path class="t-line t-brow-r" stroke-width="2.2" d="M75 59 Q83 54 92 60"/></g>' +
      '<g class="t-eyes"><ellipse class="t-white" cx="56" cy="74" rx="9.5" ry="12"/><ellipse class="t-white" cx="84" cy="74" rx="9.5" ry="12"/>' +
      '<g class="t-pupil"><circle cx="56" cy="76" r="5.4" fill="#14100c"/><circle cx="54" cy="73" r="1.7" fill="#fff"/></g>' +
      '<g class="t-pupil"><circle cx="84" cy="76" r="5.4" fill="#14100c"/><circle cx="82" cy="73" r="1.7" fill="#fff"/></g></g>' +
      '<g class="t-lids"><path d="M46 75 C46 64 51 61.5 56 61.5 C61 61.5 66 64 66 75 Z M74 75 C74 64 79 61.5 84 61.5 C89 61.5 94 64 94 75 Z" fill="' + D.lid + '" stroke="' + INK + '" stroke-width="1.8"/></g>' +
      '<g class="t-happyeyes"><path class="t-line" stroke-width="3" d="M47 77 Q56 65 65 77 M75 77 Q84 65 93 77"/></g>' +
      '<g class="t-hearts"><path d="M56 84 C45 76 45 67 51 66 C54 66 56 68 56 70 C56 68 58 66 61 66 C67 67 67 76 56 84 Z M84 84 C73 76 73 67 79 66 C82 66 84 68 84 70 C84 68 86 66 89 66 C95 67 95 76 84 84 Z" fill="#ff3b5c" stroke="' + INK + '" stroke-width="1.6"/></g>' +
      '<g class="t-winkeye"><ellipse cx="84" cy="74" rx="10.5" ry="13" fill="url(#' + id + 'd)"/><path class="t-line" stroke-width="3" d="M75 76 Q84 69 93 76"/></g>' +
      '<ellipse cx="70" cy="88" rx="3.2" ry="2.4" fill="#b8400a"/>' +
      '<g class="t-smile"><path d="M52 96 Q70 115 88 96 Q70 101 52 96 Z" fill="#fff" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/></g>' +
      '<g class="t-grin"><path d="M51 95 Q70 123 89 95 Q70 103 51 95 Z" fill="#5a1a10" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="70" cy="109" rx="7" ry="3.5" fill="#e8533d"/></g>' +
      '<g class="t-smirk"><path class="t-line" stroke-width="2.8" d="M56 102 Q70 110 86 95"/></g>' +
      '<g class="t-o"><ellipse cx="70" cy="103" rx="5.5" ry="7" fill="#5a1a10" stroke="' + INK + '" stroke-width="2"/></g>' +
      '<g class="t-yawnm"><ellipse cx="70" cy="104" rx="8" ry="11" fill="#5a1a10" stroke="' + INK + '" stroke-width="2"/><ellipse cx="70" cy="110" rx="4.6" ry="3" fill="#e8533d"/></g>' +
      '<g class="t-flat"><path class="t-line" stroke-width="2.6" d="M61 102 Q70 105 80 101"/></g>' +
      '<g class="t-frown"><path class="t-line" stroke-width="2.8" d="M58 107 Q70 98 82 107"/></g>' +
      /* the phone, held low in the right glove (replaces the right arm) */
      '<g class="t-phone">' + limb("M112 92 C122 102 118 118 104 118") + '<g transform="rotate(-12 96 114)"><rect x="87" y="98" width="18" height="30" rx="3.5" fill="#1b1e26" stroke="#0b0c10" stroke-width="1.6"/>' +
      '<rect class="t-screen" x="89" y="101" width="14" height="22" rx="1.6" fill="#7fd3ff"/><path d="M91 106 h10 M91 110 h7 M91 114 h9" stroke="#1f6fa8" stroke-width="1.4"/></g>' + glove(104, 119) + '</g>' +
      costumes() + '</svg>';
  }

  function costumes() {
    return '<g class="c-scarf"><path d="M34 112 Q70 132 106 112 L108 121 Q70 142 32 121 Z" fill="#2f9e7a" stroke="' + INK + '" stroke-width="2"/>' +
        '<path class="t-tail" d="M90 125 L101 122 L106 146 L95 147 Z" fill="#2f9e7a" stroke="' + INK + '" stroke-width="2"/><path d="M38 119 Q70 137 102 119" stroke="#bff0dd" stroke-width="2.2" fill="none"/></g>' +
      '<g class="c-flower" transform="translate(104 45)"><g fill="#ff8fb8" stroke="' + INK + '" stroke-width="1.4"><circle cy="-8" r="6"/><circle cx="7.6" cy="-2.5" r="6"/><circle cx="4.7" cy="6.5" r="6"/><circle cx="-4.7" cy="6.5" r="6"/><circle cx="-7.6" cy="-2.5" r="6"/></g><circle r="5" fill="#ffd23f" stroke="' + INK + '" stroke-width="1.4"/></g>' +
      '<g class="c-shades"><path d="M43 68 H68 Q67 86 56 86 Q45 86 43 68 Z M72 68 H97 Q95 86 84 86 Q73 86 72 68 Z" fill="#16181f" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path class="t-line" stroke-width="2.6" d="M68 71 Q70 68 72 71 M43 69 L34 66 M97 69 L106 66"/><path d="M48 72 l6 0 M77 72 l6 0" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/></g>' +
      '<g class="c-coconut">' + limb("M28 92 C16 104 24 118 40 112") + '<g class="t-sip"><path fill="none" stroke="#ff5d73" stroke-width="3" stroke-linecap="round" d="M46 108 L58 104 L66 101"/><circle cx="44" cy="119" r="14" fill="#7a4a24" stroke="' + INK + '" stroke-width="2"/>' +
        '<path d="M31 114 Q44 103 57 114 Q44 118 31 114 Z" fill="#f7efe0" stroke="' + INK + '" stroke-width="1.6"/></g>' + glove(36, 127) + '</g>' +
      '<g class="c-hat"><path d="M33 52 Q40 20 70 20 Q100 20 107 52 Q70 38 33 52 Z" fill="#ffcc22" stroke="' + INK + '" stroke-width="2.4"/><path d="M24 55 Q70 34 116 55 Q70 47 24 55 Z" fill="#f0b400" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/></g>' +
      '<g class="c-cap"><path d="M38 47 Q46 24 72 26 Q100 28 102 47 Q70 38 38 47 Z" fill="#a4552a" stroke="' + INK + '" stroke-width="2.4"/><path d="M96 45 Q116 42 122 51 Q108 52 96 50 Z" fill="#8a431e" stroke="' + INK + '" stroke-width="2"/></g>' +
      '<g class="c-party"><path d="M48 42 L72 -2 L92 42 Q70 32 48 42 Z" fill="#b07cff" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M57 27 L84 24 M52 36 L89 35" stroke="#ffd23f" stroke-width="4"/><circle cx="72" cy="-3" r="6" fill="#ffd23f" stroke="' + INK + '" stroke-width="1.8"/></g>' +
      '<g class="c-cake">' + limb("M28 92 C16 104 22 118 36 118") + '<rect x="22" y="108" width="34" height="18" rx="3" fill="#f6c28b" stroke="' + INK + '" stroke-width="2"/><path d="M22 112 q4 7 8 0 t9 0 t9 0 t8 0 V108 H22 Z" fill="#ff8fb8" stroke="' + INK + '" stroke-width="1.4"/><path d="M39 108 V98" stroke="#5b8cff" stroke-width="3"/><path d="M39 89 q5 6 0 9 q-5 -3 0 -9" fill="#ffb02e"/>' + glove(34, 129) + '</g>' +
      '<g class="c-cane">' + limb("M28 92 C16 100 14 108 22 112") + '<path d="M26 150 L14 46" stroke="#7a9a3a" stroke-width="7" stroke-linecap="round"/><path d="M23 128 l-8 1 M20 104 l-8 1 M17 78 l-8 1" stroke="#54701f" stroke-width="2.4"/><path d="M14 46 q-14 -10 -16 4 M14 46 q0 -20 14 -18 M14 46 q-6 -20 -16 -14" stroke="#5f9c3f" stroke-width="3" fill="none" stroke-linecap="round"/>' + glove(21, 112) + '</g>' +
      '<g class="c-sparkler">' + limb("M28 90 C14 88 8 80 10 72") + '<path d="M10 70 L4 40" stroke="#888" stroke-width="2.4" stroke-linecap="round"/><g class="t-fizz" stroke="#ffd23f" stroke-width="2.4" stroke-linecap="round"><path d="M4 30 v-11 M4 48 v9 M-6 40 h-11 M14 40 h10 M-3 33 l-8 -8 M11 33 l8 -8 M-3 47 l-7 7 M11 47 l7 7"/></g><circle cx="4" cy="40" r="4" fill="#fff2c4"/>' + glove(10, 72) + '</g>' +
      '<g class="c-hardhat"><path d="M34 48 Q36 16 70 16 Q104 16 106 48 Z" fill="#ffc21f" stroke="' + INK + '" stroke-width="2.4"/><path d="M62 18 h16 V46 H62 Z" fill="#ffd65c" stroke="' + INK + '" stroke-width="1.6"/><path d="M27 49 H113" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M28 49 H112" stroke="#f0ad00" stroke-width="4" stroke-linecap="round"/></g>' +
      '<g class="c-wrench">' + limb("M28 90 C14 92 11 104 16 112") + '<path d="M16 118 L6 84" stroke="#9aa3ad" stroke-width="7" stroke-linecap="round"/><path d="M12 82 a10 10 0 1 1 -8 -16 l1 9 7 -1 z" fill="#9aa3ad" stroke="' + INK + '" stroke-width="1.6"/>' + glove(15, 112) + '</g>' +
      '<g class="c-witch"><path d="M44 42 Q62 24 60 -4 Q78 6 84 2 Q82 22 96 42 Z" fill="#3a2f55" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M47 37 Q70 30 93 37" stroke="#e8731a" stroke-width="6" fill="none"/><path d="M26 46 Q70 30 114 46 Q70 38 26 46 Z" fill="#3a2f55" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/></g>' +
      '<g class="c-santa"><path d="M38 44 Q52 6 88 14 Q114 22 118 54 Q104 34 96 42 Z" fill="#d7332f" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M34 47 Q70 28 104 45" stroke="' + INK + '" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M34 47 Q70 28 104 45" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="118" cy="57" r="7.5" class="t-white"/></g>' +
      '<g class="c-pie">' + limb("M28 92 C16 104 22 118 36 118") + '<path d="M18 112 H60 L53 126 H25 Z" fill="#c9cdd6" stroke="' + INK + '" stroke-width="2"/><path d="M19 112 Q39 88 59 112 Z" fill="#e0a552" stroke="' + INK + '" stroke-width="2"/><text x="39" y="109" font-size="14" font-weight="800" text-anchor="middle" font-family="Georgia,serif" fill="' + INK + '">\u03c0</text>' + glove(34, 129) + '</g>' +
      '<g class="c-can">' + limb("M28 92 C16 100 14 110 20 116") + '<path d="M12 112 H38 L35 136 H15 Z" fill="#43b581" stroke="' + INK + '" stroke-width="2.2"/><path d="M13 118 L-6 104" stroke="#43b581" stroke-width="5" stroke-linecap="round"/><path d="M-10 99 L-2 109" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M18 112 q7 -14 14 0" fill="none" stroke="' + INK + '" stroke-width="2.4"/>' + glove(24, 112) + '</g>' +
      '<g class="c-rose">' + limb("M28 92 C16 100 14 110 20 116") + '<path d="M24 120 L14 80" stroke="#3f8f4a" stroke-width="3.4" stroke-linecap="round"/><path d="M19 100 q-14 -2 -16 -12 q14 -1 16 12" fill="#4cb36b" stroke="' + INK + '" stroke-width="1.4"/>' +
        '<circle cx="12" cy="73" r="11" fill="#e0355a" stroke="' + INK + '" stroke-width="2"/><path d="M6 73 q6 -8 12 0 q-6 6 -9 1 q3 -4 6 -1" fill="none" stroke="' + INK + '" stroke-width="1.4"/>' + glove(23, 112) + '</g>' +
      '<g class="c-helmet"><circle cx="70" cy="78" r="66" fill="#9fd8ff" opacity=".14"/><circle cx="70" cy="78" r="66" fill="none" stroke="#dfe7f2" stroke-width="4"/><path d="M22 58 Q34 26 68 17" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/><path d="M26 124 Q70 146 114 124" stroke="#c9cdd6" stroke-width="10" fill="none" stroke-linecap="round"/></g>' +
      '<g class="c-night"><path d="M36 50 Q50 14 84 22 Q112 30 120 62 Q108 46 100 47 Q70 34 36 50 Z" fill="#5b6ee1" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M34 52 Q68 34 102 48" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="120" cy="66" r="7" class="t-white"/></g>' +
      '<g class="c-zzz" fill="#8fa2ff" font-family="system-ui,sans-serif" font-weight="800"><text x="112" y="34" font-size="13">z</text><text x="122" y="22" font-size="17">z</text></g>' +
      '<g class="c-boat"><path class="t-oar" d="M34 118 L4 162" stroke="#8a5a2c" stroke-width="5" stroke-linecap="round" fill="none"/><ellipse class="t-oar" cx="6" cy="159" rx="5" ry="11" transform="rotate(34 6 159)" fill="#b07a40" stroke="' + INK + '" stroke-width="1.6"/>' +
        '<path d="M8 128 H132 Q128 160 104 164 H38 Q14 160 8 128 Z" fill="#a8672f" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M8 128 H132 M16 142 H124" stroke="' + INK + '" stroke-width="2" fill="none"/>' +
        '<path d="M0 158 q9 -6 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t14 0 V170 H0 Z" fill="#3f8fd8" opacity=".75"/></g>';
  }

  var COSTUMES = ["scarf", "flower", "shades", "coconut", "hat", "cap", "night", "zzz", "boat", "party", "cake", "cane", "sparkler", "hardhat", "wrench", "witch", "santa", "pie", "can", "helmet", "rose"];
  var FACES = ["joy", "sly", "surprised", "curious", "sleepy", "yawn", "love", "wink", "sad", "think", "phone"];

  var css = [
    ".tk svg{display:block;width:100%;height:100%;overflow:visible}",
    ".tk .t-line{fill:none;stroke:" + INK + ";stroke-linecap:round;stroke-linejoin:round}",
    ".tk .t-halo{fill:none;stroke:#fff;stroke-width:7;stroke-linecap:round;opacity:.85}",
    ".tk .t-white{fill:#fff;stroke:" + INK + ";stroke-width:1.8}",
    ".tk .t-lids,.tk .t-happyeyes,.tk .t-hearts,.tk .t-winkeye,.tk .t-grin,.tk .t-smirk,.tk .t-o,.tk .t-yawnm,.tk .t-flat,.tk .t-frown,.tk .t-phone{display:none}",
    COSTUMES.map(function (c) { return ".tk .c-" + c; }).join(",") + "{display:none}",
    COSTUMES.map(function (c) { return ".tk.w-" + c + " .c-" + c; }).join(",") + "{display:inline}",
    ".tk.w-coconut .t-arm-l,.tk.w-cake .t-arm-l,.tk.w-cane .t-arm-l,.tk.w-sparkler .t-arm-l,.tk.w-wrench .t-arm-l,.tk.w-pie .t-arm-l,.tk.w-can .t-arm-l,.tk.w-rose .t-arm-l,.tk.w-boat .t-legs,.tk.w-boat .t-shadow{display:none}",
    ".tk.joy .t-eyes,.tk.joy .t-smile{display:none}.tk.joy .t-happyeyes,.tk.joy .t-grin{display:inline}",
    ".tk.love .t-eyes,.tk.love .t-smile{display:none}.tk.love .t-hearts,.tk.love .t-grin{display:inline}",
    ".tk.sly .t-smile{display:none}.tk.sly .t-smirk{display:inline}",
    ".tk.surprised .t-smile{display:none}.tk.surprised .t-o{display:inline}.tk.surprised .t-brows{transform:translateY(-5px)}",
    ".tk.curious .t-smile{display:none}.tk.curious .t-flat{display:inline}.tk.curious .t-brow-r{transform:translateY(-5px)}",
    ".tk.sleepy .t-lids,.tk.yawn .t-lids{display:inline}.tk.sleepy .t-smile,.tk.yawn .t-smile{display:none}.tk.sleepy .t-flat,.tk.yawn .t-yawnm{display:inline}.tk.sleepy .t-pupil{display:none}",
    ".tk.wink .t-winkeye{display:inline}",
    ".tk.sad .t-smile{display:none}.tk.sad .t-frown{display:inline}",
    ".tk.think .t-smile{display:none}.tk.think .t-flat{display:inline}.tk.think .t-brow-l{transform:translateY(-5px)}",
    ".tk.phone .t-arm-r{display:none}.tk.phone .t-phone{display:inline}",
    ".tk .t-brows,.tk .t-brows path{transition:transform .2s}",
    ".tk .t-hm,.tk .t-hh{transform-origin:70px 82px}.tk .t-arm-l{transform-origin:28px 90px}.tk .t-arm-r{transform-origin:112px 90px}",
    ".tk .t-leg-l{transform-origin:58px 122px}.tk .t-leg-r{transform-origin:82px 122px}.tk .t-oar{transform-origin:34px 118px}",
    ".tk .t-eyes{transform-origin:70px 74px;transition:transform .09s}.tk.blink .t-eyes{transform:scaleY(.08)}",
    "@media(prefers-reduced-motion:no-preference){",
    ".tk .t-hm{animation:tk-spin 60s steps(60) infinite}.tk .t-hh{animation:tk-spin 720s steps(60) infinite}",
    ".tk .t-oar{animation:tk-row 2.4s ease-in-out infinite}.tk .c-coconut .t-sip{animation:tk-sip 7s ease-in-out infinite;transform-origin:44px 119px}",
    ".tk .c-zzz{animation:tk-z 2.8s ease-in-out infinite}",
    ".tk .t-fizz{animation:tk-spin 1.1s linear infinite;transform-origin:4px 40px}",
    ".tk.waving .t-arm-r{animation:tk-wave 1.6s ease-in-out}.tk.tapping .t-leg-r{animation:tk-tap .4s ease-in-out 4}",
    "}",
    "@keyframes tk-spin{to{transform:rotate(360deg)}}",
    "@keyframes tk-row{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(16deg)}}",
    "@keyframes tk-sip{0%,70%,100%{transform:none}78%,90%{transform:translate(5px,-7px) rotate(14deg)}}",
    "@keyframes tk-z{0%,100%{opacity:.25;transform:translateY(3px)}50%{opacity:1;transform:translateY(-3px)}}",
    "@keyframes tk-wave{0%,100%{transform:none}20%,60%{transform:rotate(-112deg)}40%,80%{transform:rotate(-82deg)}}",
    "@keyframes tk-tap{50%{transform:rotate(-11deg)}}"
  ].join("\n");

  global.TickArt = { svg: svg, css: css, DESIGNS: Object.keys(DESIGNS), FACES: FACES, COSTUMES: COSTUMES };
})(window);
