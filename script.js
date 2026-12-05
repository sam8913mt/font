"use strict";

const nameInput = document.getElementById("nameInput");
const searchInput = document.getElementById("searchInput");
const clearButton = document.getElementById("clearButton");
const nameForm = document.getElementById("nameForm");
const styleGrid = document.getElementById("styleGrid");
const emptyState = document.getElementById("emptyState");
const emptyMessage = document.getElementById("emptyMessage");
const resultsSummary = document.getElementById("resultsSummary");
const charCount = document.getElementById("charCount");
const toast = document.getElementById("toast");
const filterButtons = Array.from(document.querySelectorAll(".filter-button"));
const SUPABASE_URL = "https://dtdixxwptzapevsgcgis.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_lx6_kecnmOX9MGmNGELy0g_RUVBNya3";

function alphabetFromCodePoint(start) {
  return Array.from({ length: 26 }, (_, index) => String.fromCodePoint(start + index)).join("");
}

function unicodeMapper(upperOutput, lowerOutput) {
  const sourceUpper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const sourceLower = "abcdefghijklmnopqrstuvwxyz";
  const outputUpper = Array.from(upperOutput);
  const outputLower = Array.from(lowerOutput);
  const map = new Map();

  Array.from(sourceUpper).forEach((letter, index) => {
    if (outputUpper[index]) map.set(letter, outputUpper[index]);
  });
  Array.from(sourceLower).forEach((letter, index) => {
    if (outputLower[index]) map.set(letter, outputLower[index]);
  });

  return (text) => Array.from(text, (character) => map.get(character) || character).join("");
}

function partialMapper(pairs) {
  const map = new Map(pairs);
  return (text) => Array.from(text, (character) => map.get(character) || character).join("");
}

function makeEnglishStyle(name, transform, help, label = "Unicode تزئینی") {
  return { name, category: "english", label, help, transform };
}

function makeUnicodeStyle(name, upper, lower, help) {
  return makeEnglishStyle(name, unicodeMapper(upper, lower), help);
}

function overlayLatin(mark) {
  return (text) => Array.from(text, (character) => (
    /[A-Za-z]/.test(character) ? character + mark : character
  )).join("");
}

function applyLunicodeToLatin(text, toolName) {
  const tool = window.Lunicode.tools[toolName];
  return text.replace(/[A-Za-z0-9][A-Za-z0-9\s.,!?'"'-]*/g, (latinRun) => tool.encode(latinRun));
}

const scriptUpper = "𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵";
const scriptLower = "𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏";
const frakturUpper = "𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ";
const doubleStruckUpper = "𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ";
const smallCaps = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";

const englishStyles = [
  makeUnicodeStyle("Bold", alphabetFromCodePoint(0x1D400), alphabetFromCodePoint(0x1D41A), "حروف لاتین ضخیم و پررنگ."),
  makeUnicodeStyle("Italic", "𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍", "𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧", "حروف لاتین مایل؛ پشتیبانی نمایش به دستگاه بستگی دارد."),
  makeUnicodeStyle("Bold Italic", alphabetFromCodePoint(0x1D468), alphabetFromCodePoint(0x1D482), "ترکیب وزن ضخیم و حالت مایل."),
  makeUnicodeStyle("Script", scriptUpper, scriptLower, "حروف دست‌نویس یونیکد."),
  makeUnicodeStyle("Bold Script", alphabetFromCodePoint(0x1D4D0), alphabetFromCodePoint(0x1D4EA), "دست‌نویس ضخیم یونیکد."),
  makeUnicodeStyle("Fraktur", frakturUpper, "𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷", "حروف گوتیک یونیکد؛ چند حرف جایگزین ویژه دارند."),
  makeUnicodeStyle("Bold Fraktur", alphabetFromCodePoint(0x1D56C), alphabetFromCodePoint(0x1D586), "حروف گوتیک ضخیم یونیکد."),
  makeUnicodeStyle("Double-struck", doubleStruckUpper, "𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫", "حروف دوبل‌خط یونیکد؛ حروف ویژه به شکل استاندارد خود می‌مانند."),
  makeUnicodeStyle("Sans-serif", alphabetFromCodePoint(0x1D5A0), alphabetFromCodePoint(0x1D5BA), "حروف بدون سریف یونیکد."),
  makeUnicodeStyle("Sans-serif Bold", alphabetFromCodePoint(0x1D5D4), alphabetFromCodePoint(0x1D5EE), "حروف بدون سریف ضخیم."),
  makeUnicodeStyle("Sans-serif Italic", alphabetFromCodePoint(0x1D608), alphabetFromCodePoint(0x1D622), "حروف بدون سریف مایل."),
  makeUnicodeStyle("Sans-serif Bold Italic", alphabetFromCodePoint(0x1D63C), alphabetFromCodePoint(0x1D656), "حروف بدون سریف ضخیم و مایل."),
  makeUnicodeStyle("Monospace", alphabetFromCodePoint(0x1D670), alphabetFromCodePoint(0x1D68A), "حروف هم‌عرض یونیکد."),
  makeUnicodeStyle("Circled", alphabetFromCodePoint(0x24B6), alphabetFromCodePoint(0x24D0), "هر حرف داخل دایرهٔ یونیکد."),
  makeUnicodeStyle("Negative Circled", alphabetFromCodePoint(0x1F150), "abcdefghijklmnopqrstuvwxyz", "حروف بزرگ داخل دایرهٔ پر؛ برای حروف کوچک، متن اصلی حفظ می‌شود."),
  makeUnicodeStyle("Squared", alphabetFromCodePoint(0x1F130), "abcdefghijklmnopqrstuvwxyz", "حروف بزرگ داخل قاب مربعی یونیکد."),
  makeUnicodeStyle("Negative Squared", alphabetFromCodePoint(0x1F170), "abcdefghijklmnopqrstuvwxyz", "حروف بزرگ داخل مربع پر؛ حروف کوچک تغییر نمی‌کنند."),
  makeUnicodeStyle("Small Caps", smallCaps, smallCaps, "حروف کوچک‌نما؛ چند نویسه به شکل نزدیک نمایش داده می‌شوند."),
  makeUnicodeStyle("Fullwidth", alphabetFromCodePoint(0xFF21), alphabetFromCodePoint(0xFF41), "حروف با پهنای کامل."),
  makeUnicodeStyle("Regional Letters", alphabetFromCodePoint(0x1F1E6), alphabetFromCodePoint(0x1F1E6), "حروف لاتین به نشانگرهای منطقه‌ای تبدیل می‌شوند."),
  makeUnicodeStyle("Parenthesized", "⒜⒝⒞⒟⒠⒡⒢⒣⒤⒥⒦⒧⒨⒩⒪⒫⒬⒭⒮⒯⒰⒱⒲⒳⒴⒵", "⒜⒝⒞⒟⒠⒡⒢⒣⒤⒥⒦⒧⒨⒩⒪⒫⒬⒭⒮⒯⒰⒱⒲⒳⒴⒵", "حروف داخل پرانتز یونیکد."),
  makeEnglishStyle("Superscript", partialMapper([
    ["A", "ᴬ"], ["B", "ᴮ"], ["D", "ᴰ"], ["E", "ᴱ"], ["G", "ᴳ"], ["H", "ᴴ"], ["I", "ᴵ"], ["J", "ᴶ"], ["K", "ᴷ"], ["L", "ᴸ"], ["M", "ᴹ"], ["N", "ᴺ"], ["O", "ᴼ"], ["P", "ᴾ"], ["R", "ᴿ"], ["T", "ᵀ"], ["U", "ᵁ"], ["V", "ⱽ"], ["W", "ᵂ"],
    ["a", "ᵃ"], ["b", "ᵇ"], ["c", "ᶜ"], ["d", "ᵈ"], ["e", "ᵉ"], ["f", "ᶠ"], ["g", "ᵍ"], ["h", "ʰ"], ["i", "ⁱ"], ["j", "ʲ"], ["k", "ᵏ"], ["l", "ˡ"], ["m", "ᵐ"], ["n", "ⁿ"], ["o", "ᵒ"], ["p", "ᵖ"], ["r", "ʳ"], ["s", "ˢ"], ["t", "ᵗ"], ["u", "ᵘ"], ["v", "ᵛ"], ["w", "ʷ"], ["x", "ˣ"], ["y", "ʸ"], ["z", "ᶻ"]
  ]), "حروف بالانویس یونیکد؛ حروف فاقد معادل، دست‌نخورده می‌مانند."),
  makeEnglishStyle("Subscript", partialMapper([
    ["a", "ₐ"], ["e", "ₑ"], ["h", "ₕ"], ["i", "ᵢ"], ["j", "ⱼ"], ["k", "ₖ"], ["l", "ₗ"], ["m", "ₘ"], ["n", "ₙ"], ["o", "ₒ"], ["p", "ₚ"], ["r", "ᵣ"], ["s", "ₛ"], ["t", "ₜ"], ["u", "ᵤ"], ["v", "ᵥ"], ["x", "ₓ"]
  ]), "حروف زیرنویس یونیکد؛ حروف فاقد معادل، دست‌نخورده می‌مانند."),
  makeEnglishStyle("Strikethrough", overlayLatin("\u0336"), "خط ترکیبی فقط روی حروف لاتین؛ متن غیرلاتین تغییر نمی‌کند.", "نشان ترکیبی"),
  makeEnglishStyle("Underline", overlayLatin("\u0332"), "زیرخط ترکیبی فقط روی حروف لاتین.", "نشان ترکیبی"),
  makeEnglishStyle("Double Underline", overlayLatin("\u0333"), "زیرخط دوتایی ترکیبی روی حروف لاتین.", "نشان ترکیبی"),
  makeEnglishStyle("Dotted", overlayLatin("\u0307"), "نقطهٔ ترکیبی روی حروف لاتین.", "نشان ترکیبی"),
  makeEnglishStyle("Angle Brackets", (text) => "〈 " + text + " 〉", "قاب زاویه‌دار با متن اصلی."),
  makeEnglishStyle("Sparkle Frame", (text) => "✧ " + text + " ✧", "قاب ستاره‌ای با متن اصلی.", "قاب تزئینی"),
  makeEnglishStyle("Diamond Frame", (text) => "◇ " + text + " ◇", "قاب لوزی با متن اصلی.", "قاب تزئینی"),
  makeUnicodeStyle("Bold Circled", alphabetFromCodePoint(0x1F150), alphabetFromCodePoint(0x24D0), "حروف بزرگ دایره‌پر و کوچک دایره‌خطی."),
  makeUnicodeStyle("Parenthesized Capitals", "ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ", "⒜⒝⒞⒟⒠⒡⒢⒣⒤⒥⒦⒧⒨⒩⒪⒫⒬⒭⒮⒯⒰⒱⒲⒳⒴⒵", "حروف بزرگ و کوچک داخل پرانتز یونیکد."),
  makeEnglishStyle("Spaced Small Caps", (text) => Array.from(unicodeMapper(smallCaps, smallCaps)(text)).join(" "), "حروف کوچک‌نما با فاصلهٔ ظریف."),
  makeEnglishStyle("Tilde Overlay", overlayLatin("\u0334"), "خط موج‌دار ترکیبی روی حروف لاتین.", "نشان ترکیبی"),
  makeEnglishStyle("Slash Overlay", overlayLatin("\u0338"), "خط مورب ترکیبی روی حروف لاتین.", "نشان ترکیبی"),
  makeEnglishStyle("Bold Script Frame", (text) => "✧ " + unicodeMapper(alphabetFromCodePoint(0x1D4D0), alphabetFromCodePoint(0x1D4EA))(text) + " ✧", "حروف دست‌نویس ضخیم همراه با قاب.", "Unicode تزئینی"),
  makeEnglishStyle("Monospace Frame", (text) => "〔 " + unicodeMapper(alphabetFromCodePoint(0x1D670), alphabetFromCodePoint(0x1D68A))(text) + " 〕", "حروف هم‌عرض در قاب باریک.", "Unicode تزئینی"),
  makeEnglishStyle("Fullwidth Frame", (text) => "「 " + unicodeMapper(alphabetFromCodePoint(0xFF21), alphabetFromCodePoint(0xFF41))(text) + " 」", "حروف پهن در قاب نقل‌قول.", "Unicode تزئینی"),
  makeEnglishStyle("Bold Sans Frame", (text) => "⟦ " + unicodeMapper(alphabetFromCodePoint(0x1D5D4), alphabetFromCodePoint(0x1D5EE))(text) + " ⟧", "حروف بدون سریف ضخیم در قاب.", "Unicode تزئینی"),
  makeEnglishStyle("Double-struck Frame", (text) => "⋆ " + unicodeMapper(doubleStruckUpper, "𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫")(text) + " ⋆", "حروف دوبل‌خط با ستاره.", "Unicode تزئینی"),
  makeEnglishStyle("Circled Lowercase", unicodeMapper("ABCDEFGHIJKLMNOPQRSTUVWXYZ", alphabetFromCodePoint(0x24D0)), "دایره‌های کوچک با حفظ حروف بزرگ.", "Unicode تزئینی"),
  makeEnglishStyle("Square Frame", (text) => "▣ " + text + " ▣", "متن اصلی میان دو نشان مربعی.", "قاب تزئینی"),
  makeEnglishStyle("Upside-down", (text) => applyLunicodeToLatin(text, "flip"), "حروف لاتین چرخیده؛ بخش‌های غیرلاتین ثابت می‌مانند.", "Unicode تزئینی"),
  makeEnglishStyle("Mirror", (text) => applyLunicodeToLatin(text, "mirror"), "حروف لاتین آینه‌ای؛ بخش‌های غیرلاتین ثابت می‌مانند.", "Unicode تزئینی"),
  makeEnglishStyle("Bubble", (text) => applyLunicodeToLatin(text, "bubbles"), "حروف و رقم‌های لاتین با حباب‌های یونیکد.", "Unicode تزئینی"),
  makeEnglishStyle("Square Marks", (text) => applyLunicodeToLatin(text, "squares"), "نشان‌های مربعی ترکیبی دور حروف لاتین.", "Unicode تزئینی"),
  makeEnglishStyle("Rounded Square", (text) => applyLunicodeToLatin(text, "roundsquares"), "قاب‌های گرد یونیکد دور حروف لاتین.", "Unicode تزئینی"),
  makeEnglishStyle("Bent Letters", (text) => applyLunicodeToLatin(text, "bent"), "حروف لاتین با شکل‌های جایگزین و خاص.", "Unicode تزئینی"),
  makeEnglishStyle("Bold Serif Frame", (text) => "✦ " + unicodeMapper(alphabetFromCodePoint(0x1D400), alphabetFromCodePoint(0x1D41A))(text) + " ✦", "حروف بولد سریف با قاب ستاره‌ای.", "Unicode تزئینی"),
  makeEnglishStyle("Italic Serif Frame", (text) => "‹ " + unicodeMapper("𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍", "𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧")(text) + " ›", "حروف ایتالیک سریف در قاب باریک.", "Unicode تزئینی"),
  makeEnglishStyle("Script Star Trail", (text) => "⋆ " + unicodeMapper(scriptUpper, scriptLower)(text) + " ⋆", "دست‌نویس یونیکد همراه با ستاره.", "Unicode تزئینی"),
  makeEnglishStyle("Bold Script Arrows", (text) => "➶ " + unicodeMapper(alphabetFromCodePoint(0x1D4D0), alphabetFromCodePoint(0x1D4EA))(text) + " ➷", "دست‌نویس ضخیم با فلش‌های کناری.", "Unicode تزئینی"),
  makeEnglishStyle("Fraktur Book Frame", (text) => "『 " + unicodeMapper(frakturUpper, "𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷")(text) + " 』", "گوتیک یونیکد در قاب نقل‌قول.", "Unicode تزئینی"),
  makeEnglishStyle("Bold Fraktur Shards", (text) => "⟡ " + unicodeMapper(alphabetFromCodePoint(0x1D56C), alphabetFromCodePoint(0x1D586))(text) + " ⟡", "گوتیک ضخیم با دو نگین.", "Unicode تزئینی"),
  makeEnglishStyle("Double-struck Diamond", (text) => "◇ " + unicodeMapper(doubleStruckUpper, "𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫")(text) + " ◇", "دوبل‌خط با قاب لوزی.", "Unicode تزئینی"),
  makeEnglishStyle("Sans Italic Halo", (text) => "◌ " + unicodeMapper(alphabetFromCodePoint(0x1D608), alphabetFromCodePoint(0x1D622))(text) + " ◌", "بدون‌سریف مایل در قاب حلقه‌ای.", "Unicode تزئینی"),
  makeEnglishStyle("Circled Glyphs", (text) => applyLunicodeToLatin(text, "bubbles"), "هر حرف داخل حباب یونیکد.", "Unicode تزئینی"),
  makeEnglishStyle("Rounded Square Glyphs", (text) => applyLunicodeToLatin(text, "roundsquares"), "حروف داخل قاب‌های مربع‌گرد ترکیبی.", "Unicode تزئینی"),
  makeEnglishStyle("Double Bubble", (text) => "◉ " + applyLunicodeToLatin(text, "bubbles") + " ◉", "حباب‌های یونیکد با قاب حلقه‌ای.", "Unicode تزئینی"),
  makeEnglishStyle("Negative Circle Frame", (text) => "⟮ " + unicodeMapper(alphabetFromCodePoint(0x1F150), "abcdefghijklmnopqrstuvwxyz")(text) + " ⟯", "حروف بزرگ دایره‌پر با قاب بیرونی.", "Unicode تزئینی"),
  makeEnglishStyle("Negative Square Frame", (text) => "⟦ " + unicodeMapper(alphabetFromCodePoint(0x1F170), "abcdefghijklmnopqrstuvwxyz")(text) + " ⟧", "حروف بزرگ مربع‌پر در قاب دولایه.", "Unicode تزئینی"),
  makeEnglishStyle("Fullwidth Double Corner", (text) => "【 " + unicodeMapper(alphabetFromCodePoint(0xFF21), alphabetFromCodePoint(0xFF41))(text) + " 】", "حروف پهن با قاب چهارگوش.", "Unicode تزئینی"),
  makeEnglishStyle("Monospace Flight", (text) => "↠ " + unicodeMapper(alphabetFromCodePoint(0x1D670), alphabetFromCodePoint(0x1D68A))(text) + " ↞", "مونو‌اسپیس با فلش‌های دوطرفه.", "Unicode تزئینی"),
  makeEnglishStyle("Tiny Star Caps", (text) => "✦ " + unicodeMapper(smallCaps, smallCaps)(text).toUpperCase() + " ✦", "حروف کوچک‌نما همراه با ستاره.", "Unicode تزئینی"),
  makeEnglishStyle("Upside-down Spark", (text) => "✧ " + applyLunicodeToLatin(text, "flip") + " ✧", "وارونهٔ ۱۸۰ درجه با قاب ستاره‌ای.", "Unicode تزئینی"),
  makeEnglishStyle("Mirror Frame", (text) => "⟪ " + applyLunicodeToLatin(text, "mirror") + " ⟫", "حروف آینه‌ای در قاب دوخط.", "Unicode تزئینی"),
  makeEnglishStyle("Bent Crown", (text) => "♛ " + applyLunicodeToLatin(text, "bent") + " ♛", "حروف جایگزین خاص با قاب تاج.", "Unicode تزئینی"),
  makeEnglishStyle("Italic Script Frame", (text) => "❧ " + unicodeMapper(scriptUpper, scriptLower)(text) + " ❧", "دست‌نویس یونیکد در قاب برگ‌مانند.", "Unicode تزئینی")
];

function makePersianStyle(name, prefix, suffix, help, tone, label = "فونت + قاب") {
  return {
    name,
    category: "persian",
    label,
    help,
    tone,
    font: ["vazirmatn", "estedad", "sahel", "shabnam", "amiri"][tone % 5],
    transform: (text) => prefix + text + suffix
  };
}

const persianStyles = [
  makePersianStyle("ستارهٔ روشن", "✦ ", " ✦", "متن اصلی با دو ستارهٔ ساده.", 0),
  makePersianStyle("قاب نقل‌قول", "『 ", " 』", "قاب نقل‌قول ژاپنی؛ متن بدون تغییر.", 1),
  makePersianStyle("قاب بال‌دار", "༺ ", " ༻", "قاب متقارن با نمادهای تزئینی.", 2),
  makePersianStyle("لوزی کوچک", "⟡ ", " ⟡", "قاب مینیمال با لوزی‌های باریک.", 3),
  makePersianStyle("نشان لوزی", "❖ ", " ❖", "متن در میان دو نشان لوزی.", 4),
  makePersianStyle("قاب چهارگوش", "【 ", " 】", "قاب چهارگوش پررنگ.", 5),
  makePersianStyle("قاب شاهانه", "꧁ ", " ꧂", "قاب متقارن با نقش‌های پیچیده.", 6),
  makePersianStyle("قاب گوشه‌دار", "〘 ", " 〙", "قاب باریک و گوشه‌دار.", 7),
  makePersianStyle("قاب گلبرگ", "𓆩 ", " 𓆪", "نمادهای کناری؛ نمایش آن‌ها به فونت دستگاه بستگی دارد.", 0),
  makePersianStyle("نشان مرکزی", "◈ ", " ◈", "دو نماد هندسی در کنار متن.", 1),
  makePersianStyle("قاب نرم", "〈 ", " 〉", "قاب زاویه‌دار ظریف.", 2),
  makePersianStyle("قاب خواندن", "「 ", " 」", "قاب ساده با فضای تنفس.", 3),
  makePersianStyle("گل ستاره‌ای", "❋ ", " ❋", "نشان گل‌مانند در دو طرف.", 4),
  makePersianStyle("درخشش", "⋆｡ ", " ｡⋆", "قاب نقطه و ستاره.", 5),
  makePersianStyle("ماه و شب", "☾ ", " ☽", "نماد ماه در دو سمت نام.", 6),
  makePersianStyle("درخشش ریز", "⊹ ", " ⊹", "نشان‌های کوچک و متقارن.", 7),
  makePersianStyle("قاب دوخط", "⟪ ", " ⟫", "قاب باز و دوخط.", 0),
  makePersianStyle("قاب براکتی", "〔 ", " 〕", "قاب سبک با براکت‌های باریک.", 1),
  makePersianStyle("نشان موج", "༶ ", " ༶", "نشان‌های موجی در اطراف متن.", 2),
  makePersianStyle("قاب ستاره‌باران", "✧･ﾟ ", " ﾟ･✧", "قاب درخشان؛ متن اصلی حفظ می‌شود.", 3),
  makePersianStyle("دو پرانتز", "⦗ ", " ⦘", "پرانتزهای تزئینی و خوانا.", 4),
  makePersianStyle("قاب آینه‌ای", "⫷ ", " ⫸", "قاب متقارن با نوک‌های باز.", 5),
  makePersianStyle("نشان گل", "❀ ", " ❀", "نماد گل در دو طرف نام.", 6),
  makePersianStyle("قاب ستاره‌ای باریک", "﹝✦ ", " ✦﹞", "قاب نازک همراه با ستاره.", 7),
  makePersianStyle("نشان خورشید", "☼ ", " ☼", "نماد خورشید در دو طرف.", 0),
  makePersianStyle("قاب شکوفه", "❃ ", " ❃", "نشان شکوفهٔ متقارن.", 1),
  makePersianStyle("قاب نقطه‌چین", "﹏ ", " ﹏", "خط نرم در دو سمت متن.", 2),
  makePersianStyle("قاب طلایی", "《 ", " 》", "قاب کتابی با خطوط ظریف.", 3),
  makePersianStyle("نشان ستارهٔ هشت‌پر", "✺ ", " ✺", "نشان هشت‌پر در دو سمت.", 4),
  makePersianStyle("قاب موج‌دار", "≈ ", " ≈", "قاب موجی ساده.", 5),
  makePersianStyle("ستارهٔ دنباله‌دار", "⭒⋆ ", " ⋆⭒", "ستاره‌های کشیده در دو طرف نام.", 6),
  makePersianStyle("قاب نیم‌ماه", "☽⋆ ", " ⋆☾", "ماه و ستاره با چیدمان متقارن.", 7),
  makePersianStyle("نشان الماس", "⟐ ", " ⟐", "لوزی هندسی باریک.", 0),
  makePersianStyle("قاب موج و گل", "❋≈ ", " ≈❋", "ترکیب نماد گل و موج.", 1),
  makePersianStyle("قاب پرانتزی", "⸢ ", " ⸣", "قاب گوشه‌دار و مینیمال.", 2),
  makePersianStyle("نشان پرتو", "✣ ", " ✣", "نماد پرتو در دو سمت متن.", 3),
  makePersianStyle("قاب دوبل لوزی", "⋄⟡ ", " ⟡⋄", "دو لوزی باریک و متقارن.", 4),
  makePersianStyle("نشان برگ", "❧ ", " ❧", "نقش برگ در طرفین نام.", 5),
  makePersianStyle("قاب نگین", "◉ ", " ◉", "نشان گرد و پررنگ در دو طرف.", 6),
  makePersianStyle("قاب سه‌نقطه", "⁖ ", " ⁖", "نشان نقطه‌ای ظریف.", 7)
];

function orderStyles(stylesToOrder, preferredNames) {
  const positions = new Map(preferredNames.map((name, index) => [name, index]));
  if (positions.size !== stylesToOrder.length || stylesToOrder.some((style) => !positions.has(style.name))) {
    return stylesToOrder;
  }
  return stylesToOrder.slice().sort((first, second) => positions.get(first.name) - positions.get(second.name));
}

const englishStyleOrder = [
  "Bold Fraktur Shards", "Fraktur Book Frame", "Bold Fraktur", "Fraktur",
  "Bold Script Arrows", "Italic Script Frame", "Script Star Trail", "Bold Script Frame", "Bold Script", "Script",
  "Bold Serif Frame", "Double-struck Diamond", "Double-struck Frame", "Double-struck",
  "Bold Italic", "Bold", "Italic", "Italic Serif Frame", "Bold Sans Frame", "Sans-serif Bold Italic", "Sans-serif Bold",
  "Sans Italic Halo", "Sans-serif Italic", "Sans-serif", "Monospace Flight", "Monospace Frame", "Monospace",
  "Bent Crown", "Bent Letters", "Upside-down Spark", "Upside-down", "Mirror Frame", "Mirror",
  "Double Bubble", "Bubble", "Circled Glyphs", "Rounded Square Glyphs", "Rounded Square", "Square Marks",
  "Negative Circle Frame", "Negative Circled", "Bold Circled", "Circled", "Negative Square Frame", "Negative Squared", "Squared",
  "Fullwidth Double Corner", "Fullwidth Frame", "Fullwidth", "Square Frame", "Angle Brackets", "Diamond Frame", "Sparkle Frame",
  "Double Underline", "Underline", "Dotted", "Tilde Overlay", "Slash Overlay", "Strikethrough",
  "Parenthesized Capitals", "Parenthesized", "Circled Lowercase", "Spaced Small Caps", "Tiny Star Caps", "Small Caps",
  "Superscript", "Subscript", "Regional Letters"
];

const persianStyleOrder = [
  "قاب شاهانه", "قاب گلبرگ", "قاب بال‌دار", "ستارهٔ دنباله‌دار", "قاب ستاره‌باران", "قاب نیم‌ماه", "درخشش", "ماه و شب",
  "قاب موج و گل", "قاب دوبل لوزی", "نشان لوزی", "قاب نقل‌قول", "قاب آینه‌ای", "قاب دوخط", "قاب براکتی", "قاب چهارگوش",
  "قاب ستاره‌ای باریک", "نشان پرتو", "نشان گل", "گل ستاره‌ای", "قاب شکوفه", "نشان خورشید", "نشان الماس",
  "نشان ستارهٔ هشت‌پر", "نشان برگ", "درخشش ریز", "قاب نگین", "قاب نرم", "قاب خواندن", "قاب گوشه‌دار",
  "قاب پرانتزی", "دو پرانتز", "قاب نقطه‌چین", "قاب موج‌دار", "نشان موج", "نشان مرکزی", "لوزی کوچک", "قاب طلایی", "قاب سه‌نقطه", "ستارهٔ روشن"
];

const styles = orderStyles(englishStyles, englishStyleOrder).concat(orderStyles(persianStyles, persianStyleOrder));
let activeFilter = "all";
let toastTimer = 0;
let nameLogTimer = 0;
let lastLoggedName = "";

function toPersianDigits(value) {
  return String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

function updateCharacterCount() {
  charCount.textContent = toPersianDigits(Array.from(nameInput.value).length) + " / ۴۰";
}

function matchesSearch(style, query) {
  if (!query) return true;
  const haystack = (style.name + " " + style.label + " " + style.help).toLocaleLowerCase();
  return haystack.includes(query.toLocaleLowerCase());
}

function makeCard(style, index, output) {
  const card = document.createElement("article");
  card.className = "style-card tone-" + (style.tone ?? (index % 8));
  card.dataset.kind = style.category;
  if (style.font) card.dataset.font = style.font;
  card.tabIndex = 0;
  card.setAttribute("aria-label", style.name + "، " + style.label + "؛ برای کپی‌کردن Enter یا Space را بزن");
  card.setAttribute("aria-keyshortcuts", "Enter Space");

  const meta = document.createElement("div");
  meta.className = "card-meta";
  const name = document.createElement("span");
  name.className = "style-name";
  name.textContent = style.name;
  const tag = document.createElement("span");
  tag.className = "style-tag";
  tag.textContent = style.label;
  meta.append(name, tag);

  const sample = document.createElement("div");
  sample.className = "style-sample";
  sample.dir = style.category === "english" ? "ltr" : "rtl";
  sample.lang = style.category === "english" ? "en" : "fa";
  sample.textContent = output;

  const footer = document.createElement("div");
  footer.className = "card-footer";
  const hint = document.createElement("span");
  hint.className = "style-hint";
  hint.textContent = style.help;
  const copyButton = document.createElement("button");
  copyButton.type = "button";
  copyButton.className = "copy-button";
  copyButton.setAttribute("aria-label", "کپی " + style.name);
  const copyTextLabel = document.createElement("span");
  copyTextLabel.textContent = "کپی";
  const copyIcon = document.createElement("span");
  copyIcon.className = "copy-icon";
  copyIcon.setAttribute("aria-hidden", "true");
  copyButton.append(copyTextLabel, copyIcon);
  footer.append(hint, copyButton);

  card.append(meta, sample, footer);
  card.addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    copyToClipboard(output);
  });
  card.addEventListener("keydown", (event) => {
    if (event.target !== card || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    copyToClipboard(output);
  });
  copyButton.addEventListener("click", (event) => {
    event.stopPropagation();
    copyToClipboard(output);
  });
  return card;
}

function renderResults() {
  const name = nameInput.value;
  const query = searchInput.value.trim();
  styleGrid.replaceChildren();
  updateCharacterCount();

  if (!name.trim()) {
    resultsSummary.textContent = "۰ استایل";
    const availableCount = activeFilter === "all" ? styles.length : styles.filter((style) => style.category === activeFilter).length;
    emptyMessage.textContent = "نامت را بنویس تا " + toPersianDigits(availableCount) + " ایدهٔ استایل را ببینی.";
    emptyState.hidden = false;
    return;
  }

  const visibleStyles = styles.filter((style) => {
    return (activeFilter === "all" || style.category === activeFilter) && matchesSearch(style, query);
  });

  visibleStyles.forEach((style) => {
    const styleIndex = styles.indexOf(style);
    const output = style.transform(name);
    styleGrid.append(makeCard(style, styleIndex, output));
  });

  resultsSummary.textContent = toPersianDigits(visibleStyles.length) + " استایل";
  emptyState.hidden = visibleStyles.length > 0;
  if (visibleStyles.length === 0) {
    emptyMessage.textContent = "با این عبارت استایلی پیدا نشد.";
  }
}

function showToast(message, isError = false) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle("is-error", isError);
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
}

function copyWithFallback(value) {
  const temporaryField = document.createElement("textarea");
  temporaryField.value = value;
  temporaryField.setAttribute("readonly", "");
  temporaryField.style.position = "fixed";
  temporaryField.style.insetInlineStart = "-9999px";
  temporaryField.style.top = "0";
  document.body.append(temporaryField);
  try {
    temporaryField.select();
    temporaryField.setSelectionRange(0, temporaryField.value.length);
    const copied = document.execCommand("copy");
    if (!copied) throw new Error("Copy command was not available.");
  } finally {
    temporaryField.remove();
  }
}

async function logNameUse(name, styleName) {
  const response = await fetch(SUPABASE_URL + "/rest/v1/name_logs", {
    method: "POST",
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify({ name, style_name: styleName })
  });
  if (!response.ok) throw new Error("Name log could not be saved.");
}

async function logEnteredName() {
  const name = nameInput.value.trim();
  if (!name) {
    lastLoggedName = "";
    return;
  }
  if (name === lastLoggedName) return;
  try {
    await logNameUse(name, "نام وارد شد");
    lastLoggedName = name;
  } catch (error) {
    // Keep name entry and copying usable if the logging service is unavailable.
  }
}

async function copyToClipboard(value) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(value);
      } catch (error) {
        copyWithFallback(value);
      }
    } else {
      copyWithFallback(value);
    }
    showToast("کپی شد");
  } catch (error) {
    showToast("کپی انجام نشد؛ دوباره تلاش کن.", true);
  }
}

nameForm.addEventListener("submit", (event) => event.preventDefault());
nameInput.addEventListener("input", () => {
  renderResults();
  window.clearTimeout(nameLogTimer);
  nameLogTimer = window.setTimeout(logEnteredName, 900);
});
nameInput.addEventListener("blur", () => {
  window.clearTimeout(nameLogTimer);
  logEnteredName();
});
searchInput.addEventListener("input", renderResults);
clearButton.addEventListener("click", () => {
  nameInput.value = "";
  renderResults();
  nameInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle("is-active", selected);
      filterButton.setAttribute("aria-pressed", String(selected));
    });
    renderResults();
  });
});

document.querySelectorAll("[data-count]").forEach((count) => {
  const category = count.dataset.count;
  count.textContent = toPersianDigits(category === "all" ? styles.length : styles.filter((style) => style.category === category).length);
});

renderResults();
