
const form = document.getElementById("chatForm");
const input = document.getElementById("userInput");
const messages = document.getElementById("messages");
const micBtn = document.getElementById("micBtn");
const statusText = document.getElementById("status");
const mouth = document.getElementById("mouth");

const OWNER = "Xojimurod";
const KEY = "myai_chat_v1";

let busy = false;
let speaking = false;
let recognition = null;
let mouthTimer = null;

function setStatus(text) {
  statusText.textContent = text;
}

function addMessage(text, type) {
  const el = document.createElement("div");
  el.className = "message " + type;
  el.textContent = text;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
  return el;
}

let history = [];

try {
  history = JSON.parse(localStorage.getItem(KEY) || "[]");
  if (!Array.isArray(history)) history = [];
} catch {
  history = [];
}

function saveHistory() {
  try {
    localStorage.setItem(KEY, JSON.stringify(history.slice(-100)));
  } catch {}
}

function remember(role, text) {
  history.push({ role, text });
  history = history.slice(-100);
  saveHistory();
}

function normalize(text) {
  return text.toLowerCase()
    .replace(/[ʻʼ‘’`]/g, "'")
    .replace(/[!?.,;:()[\]"“”]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// BILIMLAR BAZASI: yangi savollarni shu yerga qo'shasan.
const knowledge = [
  {
    keys: ["html nima", "html"],
    answer: "HTML — veb-sahifaning tuzilishini yaratadigan belgilash tili."
  },
  {
    keys: ["css nima", "css"],
    answer: "CSS sayt dizaynini, ranglarini, shriftlarini va elementlar joylashuvini boshqaradi."
  },
  {
    keys: ["javascript nima", "js nima", "javascript"],
    answer: "JavaScript saytlarga interaktivlik qo'shadi. Masalan, tugmalar, chat va animatsiyalar."
  },
  {
    keys: ["python nima", "python"],
    answer: "Python — o'rganish nisbatan oson bo'lgan dasturlash tili. U avtomatlashtirish, veb va AI loyihalarida ishlatiladi."
  },
  {
    keys: ["ai nima", "sun'iy intellekt nima", "suniy intellekt"],
    answer: "Sun'iy intellekt matnni tushunish, ma'lumotni tahlil qilish va javob yaratish kabi vazifalarni bajaruvchi texnologiyalar sohasidir. Men hozir tayyor bilimlar bazasi asosida ishlayman."
  },
  {
    keys: ["o'zbekiston poytaxti", "uzbekiston poytaxti", "toshkent"],
    answer: "O'zbekistonning poytaxti — Toshkent."
  },
  {
    keys: ["amir temur"],
    answer: "Amir Temur XIV asrda yirik davlat barpo etgan tarixiy hukmdor va sarkarda."
  },
  {
    keys: ["alisher navoiy", "navoiy"],
    answer: "Alisher Navoiy buyuk shoir va mutafakkir, turkiy adabiyotning yirik namoyandasi."
  },
  {
    keys: ["yer nima", "yer sayyorasi"],
    answer: "Yer — Quyosh tizimidagi hayot mavjudligi ma'lum bo'lgan sayyora."
  },
  {
    keys: ["quyosh tizimi", "sayyoralar"],
    answer: "Quyosh tizimida sakkizta asosiy sayyora bor: Merkuriy, Venera, Yer, Mars, Yupiter, Saturn, Uran va Neptun."
  },
  {
    keys: ["fotosintez"],
    answer: "Fotosintez — o'simliklar yorug'lik energiyasi yordamida organik moddalar hosil qiladigan jarayon."
  },
  {
    keys: ["gravitatsiya"],
    answer: "Gravitatsiya — massaga ega jismlarning bir-birini tortish hodisasi."
  },
  {
    keys: ["kitob o'qish", "kitob o'qimoq"],
    answer: "Kitob o'qish bilimni kengaytiradi va lug'at boyligini oshiradi."
  },
  {
    keys: ["internet nima"],
    answer: "Internet — dunyo bo'ylab qurilmalar va tarmoqlarni bog'lovchi global tizim."
  },
  {
    keys: ["api nima"],
    answer: "API — dasturlarning bir-biri bilan muloqot qilishiga imkon beradigan interfeys."
  },
  {
    keys: ["algoritm"],
    answer: "Algoritm — muammoni hal qilish uchun ketma-ket bajariladigan qadamlar."
  },
  {
    keys: ["kompyuter"],
    answer: "Kompyuter ma'lumotlarni dasturlar asosida qayta ishlaydigan elektron qurilma."
  },
  {
    keys: ["parol", "kuchli parol"],
    answer: "Kuchli parol uzun va noyob bo'ladi. Har bir xizmat uchun alohida parol ishlatish foydali."
  },
  {
    keys: ["do'stlik"],
    answer: "Do'stlik ishonch, samimiylik, hurmat va o'zaro yordamga asoslanadi."
  },
  {
    keys: ["sport"],
    answer: "Sport jismoniy faollikni oshiradi va umumiy salomatlikka yordam beradi."
  },
  {
    keys: ["suv aylanishi"],
    answer: "Suv bug'lanadi, bulutlarda kondensatsiyalanadi va yomg'ir yoki qor sifatida yerga qaytadi."
  },
  {
    keys: ["geografiya"],
    answer: "Geografiya Yer yuzasi, tabiat, aholi va mamlakatlarni o'rganadi."
  },
  {
    keys: ["tarix nima"],
    answer: "Tarix insoniyatning o'tmishini manbalar va dalillar orqali o'rganadi."
  },
  {
    keys: ["matematika"],
    answer: "Matematika sonlar, shakllar, o'lchovlar va mantiqiy munosabatlarni o'rganadi."
  },
  {
    keys: ["ingliz tili"],
    answer: "Ingliz tilini o'rganish uchun yangi so'zlar, tinglash, o'qish va gapirishni har kuni mashq qil."
  },
  {
    keys: ["robot nima", "robototexnika"],
    answer: "Robot — ayrim vazifalarni avtomatik bajarishga mo'ljallangan qurilma."
  },
  {
    keys: ["github", "git nima"],
    answer: "Git koddagi o'zgarishlarni kuzatadi, GitHub esa kodni internetda saqlash va ulashishga yordam beradi."
  },
  {
    keys: ["localstorage"],
    answer: "localStorage brauzerda ma'lumotlarni saqlaydi, hatto sahifa yopilgandan keyin ham."
  },
  {
    keys: ["json nima"],
    answer: "JSON — ma'lumotlarni saqlash va dasturlar orasida uzatish uchun ishlatiladigan matn formati."
  },
  {
    keys: ["motivatsiya"],
    answer: "Katta maqsadlarni kichik vazifalarga ajrat va har kuni oz bo'lsa ham harakat qil."
  },
  {
    keys: ["salomatlik", "sog'lom turmush"],
    answer: "Yetarli uyqu, muvozanatli ovqatlanish va muntazam jismoniy faollik sog'lom turmushning muhim qismlaridir."
  },
  {
    keys: ["soliha rahmat", "soliha rahmat dedi"],
    answer: "arzimaydi soliha yaxshi uhla har kuni ham nastya ko'rmagin"
  },
  {
    keys: ["soliha", "solihaga gapirib qo'y"],
    answer: "Soliha uyga kir ayangni aytganini qil nastya ko'ra verma uhla ertalab ayang va akang bilan nomoz o'qi"
  },
  {
    keys: ["Xop", "sol"],
    answer: "aqlli qiz ekansan ertaga bohchaga ertaroq turib ket mayli hayrli tun"
  },
  {
    keys: ["hayrli tun jarvis", "Xayr"],
    answer: "hayrli tun hojimurod yaxshi tushlar ko'ring va soliha ham yaxshi tushlar ko'rsin bay bay"
  },
  {
    keys: ["Zaxro", "Xayr"],
    answer: "Zaxro ayangdan so'ramasdan o'ynaganoi chiqma aks holda ayang uradi yag'ach uyda"
  },
  {
  keys: ["telegram nima", "telegram haqida"],
  answer: "Telegram — xabar yuborish, qo'ng'iroq qilish va fayl almashish uchun messenjer."
},
{
  keys: ["youtube nima", "youtube haqida"],
  answer: "YouTube — videolarni tomosha qilish va joylashtirish uchun internet platformasi."
},
{
  keys: ["instagram nima", "instagram haqida"],
  answer: "Instagram — rasm, video va hikoyalar ulashish uchun ijtimoiy tarmoq."
},
{
  keys: ["wi fi nima", "wifi nima"],
  answer: "Wi-Fi — qurilmalarni simsiz tarmoqqa ulash texnologiyasi."
},
{
  keys: ["bluetooth nima", "bluetooth haqida"],
  answer: "Bluetooth — qurilmalar orasida qisqa masofada simsiz aloqa o'rnatish texnologiyasi."
},
{
  keys: ["monitor nima", "monitor vazifasi"],
  answer: "Monitor kompyuterdagi tasvir, matn va videolarni ekranda ko'rsatadi."
},
{
  keys: ["klaviatura nima", "klaviatura vazifasi"],
  answer: "Klaviatura kompyuterga harflar, raqamlar va buyruqlar kiritish uchun ishlatiladi."
},
{
  keys: ["sichqoncha nima", "kompyuter sichqonchasi"],
  answer: "Kompyuter sichqonchasi ekrandagi kursorni boshqarish va elementlarni tanlash uchun kerak."
},
{
  keys: ["printer nima", "printer vazifasi"],
  answer: "Printer hujjat va rasmlarni qog'ozga chiqaradigan qurilma."
},
{
  keys: ["ssd nima", "ssd haqida"],
  answer: "SSD — ma'lumotlarni tez saqlash va o'qish uchun ishlatiladigan xotira qurilmasi."
},
{
  keys: ["ram nima", "tezkor xotira nima"],
  answer: "RAM — dasturlar ishlayotgan paytda kerak bo'ladigan ma'lumotlarni vaqtincha saqlovchi tezkor xotira."
},
{
  keys: ["operatsion tizim nima", "operatsion tizimlar"],
  answer: "Operatsion tizim qurilmaning dasturlari va resurslarini boshqaradi. Masalan, Windows, Linux va Android."
},
{
  keys: ["windows nima", "windows haqida"],
  answer: "Windows — Microsoft tomonidan ishlab chiqilgan kompyuter operatsion tizimi."
},
{
  keys: ["android nima", "android haqida"],
  answer: "Android — ko'plab telefon va planshetlarda ishlatiladigan operatsion tizim."
},
{
  keys: ["iphone nima", "iphone haqida"],
  answer: "iPhone — Apple kompaniyasi ishlab chiqaradigan smartfon."
},
{
  keys: ["kamera nima", "kamera vazifasi"],
  answer: "Kamera surat va videolarni yozib olish uchun ishlatiladi."
},
{
  keys: ["batareya nima", "batareya vazifasi"],
  answer: "Batareya elektr energiyasini saqlash va qurilmalarni quvvat bilan ta'minlash uchun xizmat qiladi."
},
{
  keys: ["pdf nima", "pdf formati"],
  answer: "PDF — hujjat ko'rinishini turli qurilmalarda saqlashga yordam beradigan fayl formati."
},
{
  keys: ["zip nima", "zip fayl nima"],
  answer: "ZIP — bir yoki bir nechta faylni siqib, bitta arxivga birlashtirish formati."
},
{
  keys: ["brauzer nima", "brauzerlar"],
  answer: "Brauzer internetdagi sahifalarni ochish uchun ishlatiladi. Masalan, Chrome, Firefox va Edge."
},
{
  keys: ["google nima", "google haqida"],
  answer: "Google — qidiruv tizimi va ko'plab internet xizmatlarini taklif qiladigan texnologiya kompaniyasi."
},
{
  keys: ["qidiruv tizimi nima", "internetdan qidirish"],
  answer: "Qidiruv tizimi internetdagi ma'lumotlarni kalit so'zlar orqali topishga yordam beradi."
},
{
  keys: ["elektron pochta nima", "email nima"],
  answer: "Elektron pochta internet orqali xabar va fayllar yuborish hamda qabul qilish xizmatidir."
},
{
  keys: ["sun'iy yo'ldosh nima", "suniy yoldosh nima"],
  answer: "Sun'iy yo'ldosh insonlar tomonidan yaratilgan va sayyora yoki boshqa osmon jismi atrofida harakatlanadigan qurilma."
},
{
  keys: ["raketa nima", "raketa haqida"],
  answer: "Raketa reaktiv kuch yordamida harakatlanadi va kosmik apparatlarni uchirishda ishlatilishi mumkin."
},
{
  keys: ["astronavt kim", "kosmonavt kim"],
  answer: "Astronavt yoki kosmonavt — kosmik parvozda qatnashadigan maxsus tayyorgarlikdan o'tgan inson."
},
{
  keys: ["galaktika nima", "galaktika haqida"],
  answer: "Galaktika — yulduzlar, gaz, chang va qorong'i modda kabi tarkibiy qismlardan iborat ulkan tizim."
},
{
  keys: ["somon yo'li nima", "somon yo'li galaktikasi"],
  answer: "Somon Yo'li — Quyosh tizimi joylashgan galaktika."
},
{
  keys: ["qora tuynuk nima", "qora tuynuk haqida"],
  answer: "Qora tuynuk — tortishish kuchi shunchalik kuchli bo'lgan hududki, undan yorug'lik ham chiqib keta olmaydi."
},
{
  keys: ["meteor nima", "meteor haqida"],
  answer: "Meteor — kosmik jism atmosferaga kirganda hosil bo'ladigan yorug'lik hodisasi."
},
{
  keys: ["vulqon nima", "vulqon haqida"],
  answer: "Vulqon — Yer ichidagi magma, gaz va boshqa moddalar yuzaga chiqishi mumkin bo'lgan geologik tuzilma."
},
{
  keys: ["zilzila nima", "zilzila haqida"],
  answer: "Zilzila — Yer po'stida to'plangan energiya ajralishi natijasida yuz beradigan yer silkinishi."
},
{
  keys: ["kamalak qanday paydo bo'ladi", "kamalak nima"],
  answer: "Kamalak quyosh nuri suv tomchilarida sinib va ranglarga ajralib qaytganda ko'rinadi."
},
{
  keys: ["chaqmoq nima", "chaqmoq haqida"],
  answer: "Chaqmoq — bulutlar orasida yoki bulut bilan yer orasida sodir bo'ladigan kuchli elektr razryadi."
},
{
  keys: ["bulut nima", "bulutlar qanday hosil bo'ladi"],
  answer: "Bulutlar havodagi suv bug'i sovib, mayda suv tomchilari yoki muz kristallariga aylanganda hosil bo'ladi."
},
{
  keys: ["qor qanday yog'adi", "qor qanday hosil bo'ladi"],
  answer: "Bulutlardagi muz kristallari birlashib kattalashganda qor parchalari hosil bo'lishi mumkin."
},
{
  keys: ["shamol nima", "shamol qanday hosil bo'ladi"],
  answer: "Shamol — havoning bir joydan boshqa joyga harakatlanishi. U ko'pincha atmosfera bosimi farqlari sababli yuz beradi."
},
{
  keys: ["cho'l nima", "cho'l haqida"],
  answer: "Cho'l — yog'ingarchilik kam bo'lgan va o'simliklari siyrak uchraydigan tabiiy hudud."
},
{
  keys: ["o'rmon nima", "o'rmon haqida"],
  answer: "O'rmon — daraxtlar ustunlik qiladigan, ko'plab hayvon va o'simliklar yashaydigan ekotizim."
},
{
  keys: ["dengiz nima", "dengiz haqida"],
  answer: "Dengiz — okean bilan bog'langan yoki qisman quruqlik bilan o'ralgan sho'r suv havzasi."
},
{
  keys: ["daryo nima", "daryo haqida"],
  answer: "Daryo — tabiiy o'zan bo'ylab oqadigan suv oqimi."
},
{
  keys: ["ko'l nima", "ko'l haqida"],
  answer: "Ko'l — quruqlik ichidagi tabiiy suv havzasi."
},
{
  keys: ["muzlik nima", "muzlik haqida"],
  answer: "Muzlik — uzoq vaqt davomida to'plangan qorning siqilib muzga aylanishi natijasida hosil bo'ladigan katta muz massasi."
},
{
  keys: ["qish fasli", "qish haqida"],
  answer: "Qish — yilning eng sovuq fasli bo'lib, ko'plab hududlarda qor va sovuq havo kuzatiladi."
},
{
  keys: ["bahor fasli", "bahor haqida"],
  answer: "Bahor — ko'plab o'simliklar o'sib, gullay boshlaydigan fasl."
},
{
  keys: ["yoz fasli", "yoz haqida"],
  answer: "Yoz — ko'plab hududlarda yilning eng issiq fasli."
},
{
  keys: ["kuz fasli", "kuz haqida"],
  answer: "Kuz — ko'plab daraxtlarning barglari rangini o'zgartirib, to'kiladigan fasl."
},
{
  keys: ["haftada nechta kun", "hafta kunlari"],
  answer: "Bir haftada yetti kun bor: dushanba, seshanba, chorshanba, payshanba, juma, shanba va yakshanba."
},
{
  keys: ["bir yilda nechta oy", "yil oylari"],
  answer: "Bir yilda 12 oy bor."
},
{
  keys: ["kabisa yili nima", "kabisa yili"],
  answer: "Kabisa yilida 366 kun bo'ladi va fevral 29 kundan iborat bo'ladi."
},
{
  keys: ["bir sutkada necha soat", "sutkada necha soat"],
  answer: "Bir sutka 24 soatdan iborat."
},
{
  keys: ["bir soatda necha daqiqa", "soatda necha minut"],
  answer: "Bir soatda 60 daqiqa bor."
},
{
  keys: ["bir daqiqada necha soniya", "daqiqada necha sekund"],
  answer: "Bir daqiqada 60 soniya bor."
},
{
  keys: ["bir kilometr necha metr", "km necha metr"],
  answer: "Bir kilometr 1000 metrga teng."
},
{
  keys: ["bir metr necha santimetr", "metr necha sm"],
  answer: "Bir metr 100 santimetrga teng."
},
{
  keys: ["bir kilogramm necha gramm", "kg necha gramm"],
  answer: "Bir kilogramm 1000 grammga teng."
},
{
  keys: ["uchburchak nima", "uchburchak haqida"],
  answer: "Uchburchak — uchta tomoni va uchta burchagi bo'lgan geometrik shakl."
},
{
  keys: ["kvadrat nima", "kvadrat haqida"],
  answer: "Kvadratning to'rtta teng tomoni va to'rtta to'g'ri burchagi bor."
},
{
  keys: ["to'g'ri to'rtburchak nima", "togri tortburchak"],
  answer: "To'g'ri to'rtburchakning qarama-qarshi tomonlari teng va barcha burchaklari 90 daraja."
},
{
  keys: ["doira nima", "doira haqida"],
  answer: "Doira — aylana bilan chegaralangan tekislik qismi."
},
{
  keys: ["pi soni nima", "pi nechiga teng"],
  answer: "Pi soni taxminan 3.14159 ga teng va aylana uzunligining diametriga nisbatini ifodalaydi."
},
{
  keys: ["juft son nima", "juft sonlar"],
  answer: "Juft son 2 ga qoldiqsiz bo'linadi. Masalan, 2, 4, 6, 8 va 10."
},
{
  keys: ["toq son nima", "toq sonlar"],
  answer: "Toq son 2 ga qoldiqsiz bo'linmaydi. Masalan, 1, 3, 5, 7 va 9."
},
{
  keys: ["tub son nima", "tub sonlar"],
  answer: "Tub son faqat 1 ga va o'ziga qoldiqsiz bo'linadigan, 1 dan katta natural sondir. Masalan, 2, 3, 5 va 7."
},
{
  keys: ["kasr nima", "kasr haqida"],
  answer: "Kasr butunning bir yoki bir nechta qismini ifodalaydi. Masalan, 1/2 — yarim."
},
{
  keys: ["foiz nima", "foiz haqida"],
  answer: "Foiz — yuzdan bir ulush. Masalan, 50 foiz butunning yarmiga teng."
},
{
  keys: ["perimetr nima", "perimetr qanday topiladi"],
  answer: "Perimetr shaklning barcha tomonlari uzunliklari yig'indisidir."
},
{
  keys: ["yuza nima matematikada", "shakl yuzasi"],
  answer: "Yuza — tekis shakl egallagan maydon miqdori."
},
{
  keys: ["tezlik formulasi", "tezlik qanday topiladi"],
  answer: "Tezlikni topish formulasi: v = s / t. Ya'ni masofa vaqtga bo'linadi."
},
{
  keys: ["o'rtacha tezlik nima", "ortacha tezlik"],
  answer: "O'rtacha tezlik umumiy masofani umumiy vaqtga bo'lish orqali topiladi."
},
{
  keys: ["rim raqamlari", "rim raqamlari nima"],
  answer: "Rim raqamlarida I — 1, V — 5, X — 10, L — 50, C — 100, D — 500 va M — 1000."
},
{
  keys: ["kitob muallifi kim", "kitobni kim yozadi"],
  answer: "Kitob muallifi — kitobni yozgan inson."
},
{
  keys: ["ertak nima", "ertak haqida"],
  answer: "Ertak — ko'pincha xayoliy voqealar, qahramonlar va ibratli g'oyalarni o'z ichiga oladigan hikoya."
},
{
  keys: ["she'r nima", "sher nima adabiyot"],
  answer: "She'r — ohang, ritm va badiiy ifoda vositalari orqali yoziladigan adabiy asar."
},
{
  keys: ["roman nima", "roman haqida"],
  answer: "Roman — qahramonlar hayoti va voqealarni keng yoritadigan yirik nasriy adabiy janr."
},
{
  keys: ["maqol nima", "maqol degani nima"],
  answer: "Maqol — xalq tajribasi va donoligini qisqa, mazmunli shaklda ifodalovchi hikmatli gap."
},
{
  keys: ["alisher navoiy qachon tug'ilgan", "navoiy tug'ilgan yil"],
  answer: "Alisher Navoiy 1441-yil 9-fevralda Hirot shahrida tug'ilgan."
},
{
  keys: ["zahiriddin bobur kim", "bobur haqida"],
  answer: "Zahiriddin Muhammad Bobur — shoir, davlat arbobi va Boburiylar sulolasi asoschisi."
},
{
  keys: ["abdulla qodiriy kim", "abdulla qodiriy haqida"],
  answer: "Abdulla Qodiriy — o'zbek adabiyotining yirik yozuvchisi va o'zbek romanchiligi asoschilaridan biri."
},
{
  keys: ["o'zbekiston bayrog'i ranglari", "bayrog'imiz ranglari"],
  answer: "O'zbekiston bayrog'ida moviy, oq va yashil ranglar, ular orasida ikkita qizil chiziq bor. Yuqori qismida yarim oy va 12 ta yulduz tasvirlangan."
},
{
  keys: ["o'zbekiston madhiyasi", "davlat madhiyasi"],
  answer: "O'zbekiston Respublikasining davlat madhiyasi 1992-yil 10-dekabrda qabul qilingan. So'zlari Abdulla Oripovga, musiqasi Mutal Burhonovga tegishli."
},
{
  keys: ["o'zbekiston gerbi", "davlat gerbi"],
  answer: "O'zbekiston davlat gerbi 1992-yil 2-iyulda qabul qilingan."
},
{
  keys: ["mustaqillik kuni", "o'zbekiston mustaqilligi"],
  answer: "O'zbekistonning Mustaqillik kuni 1-sentabrda nishonlanadi."
},
{
  keys: ["konstitutsiya nima", "konstitutsiya haqida"],
  answer: "Konstitutsiya — davlatning asosiy qonuni bo'lib, davlat tuzilishi va fuqarolarning asosiy huquqlarini belgilaydi."
},
{
  keys: ["dunyo aholisi", "yer yuzida qancha odam bor"],
  answer: "Dunyo aholisi 8 milliarddan oshgan. Aniq son vaqt o'tishi bilan o'zgaradi."
},
{
  keys: ["eng katta davlat", "maydoni eng katta mamlakat"],
  answer: "Maydoni bo'yicha dunyodagi eng katta davlat — Rossiya."
},
{
  keys: ["eng kichik davlat", "dunyodagi eng kichik mamlakat"],
  answer: "Dunyoning maydoni bo'yicha eng kichik mustaqil davlati — Vatikan."
},
{
  keys: ["bmt nima", "birlashgan millatlar tashkiloti"],
  answer: "BMT — xalqaro tinchlik, xavfsizlik va davlatlar o'rtasidagi hamkorlikni qo'llab-quvvatlovchi tashkilot."
},
{
  keys: ["olimpiada nima", "olimpiya o'yinlari"],
  answer: "Olimpiya o'yinlari turli mamlakat sportchilari qatnashadigan xalqaro sport musobaqalaridir."
},
{
  keys: ["futbolda nechta o'yinchi", "futbol jamoasida nechta odam"],
  answer: "Futbolda har bir jamoa maydonda odatda 11 nafardan o'yinchi bilan qatnashadi."
},
{
  keys: ["basketbol nima", "basketbolda nechta o'yinchi"],
  answer: "Basketbolda har bir jamoaning maydonda 5 nafardan o'yinchisi bo'ladi."
},
{
  keys: ["shaxmat nima", "shaxmat haqida"],
  answer: "Shaxmat ikki kishi o'ynaydigan strategik stol o'yini bo'lib, har bir o'yinchi 16 ta dona bilan boshlaydi."
},
{
  keys: ["suzish foydasi", "suzish nima beradi"],
  answer: "Suzish ko'plab mushaklarni ishlatadi, chidamlilikni rivojlantiradi va jismoniy faollikni oshiradi."
},
{
  keys: ["velosiped foydasi", "velosiped haydash"],
  answer: "Velosiped haydash jismoniy faollikni oshiradi va yurak-qon tomir salomatligini qo'llab-quvvatlaydi."
},
{
  keys: ["ertalabki badantarbiya", "ertalab mashq qilish"],
  answer: "Yengil ertalabki badantarbiya tanani uyg'otishga va kunni faol boshlashga yordam beradi."
},
{
  keys: ["to'g'ri ovqatlanish", "sog'lom ovqatlanish"],
  answer: "Muvozanatli ovqatlanishda sabzavot, meva, oqsil manbalari va don mahsulotlari bo'lishi, suv yetarli ichilishi muhim."
},
{
  keys: ["meva foydasi", "mevalar nima uchun foydali"],
  answer: "Mevalar vitaminlar, minerallar, suv va tolalar manbai bo'lib, sog'lom ovqatlanishning muhim qismidir."
},
{
  keys: ["sabzavot foydasi", "sabzavotlar nima uchun kerak"],
  answer: "Sabzavotlar vitaminlar, minerallar va tolalar bilan ta'minlaydi."
},
{
  keys: ["tishlarni parvarish qilish", "tishni qanday tozalash"],
  answer: "Tishlarni kuniga ikki marta ftorli pasta bilan tozalash va tish oralig'ini ham tozalash og'iz salomatligiga yordam beradi."
},
{
  keys: ["qo'l yuvish foydasi", "qo'lni yuvish"],
  answer: "Qo'llarni sovun bilan muntazam yuvish ko'plab mikroblar va infeksiyalar tarqalishini kamaytiradi."
},
{
  keys: ["stress nima", "stress haqida"],
  answer: "Stress — qiyin yoki talabchan vaziyatlarga organizmning jismoniy va ruhiy javobi. Dam olish va yaqinlar bilan suhbatlashish yordam berishi mumkin."
},
{
  keys: ["yaxshi odatlar", "foydali odatlar"],
  answer: "Foydali odatlarga muntazam o'qish, vaqtida uxlash, jismoniy faollik va kundalik reja tuzish kiradi."
},
{
  keys: ["o'ziga ishonch", "o'zimga qanday ishonaman"],
  answer: "O'ziga ishonchni rivojlantirish uchun kichik maqsadlar qo'y, yutuqlaringni qayd et va xatolardan o'rgan."
},
{
  keys: ["kompyuter virusi nima", "virus nima kompyuterda"],
  answer: "Kompyuter virusi — qurilmaga zarar yetkazishi yoki fayllarga ta'sir qilishi mumkin bo'lgan zararli dastur."
},
{
  keys: ["antivirus nima", "antivirus vazifasi"],
  answer: "Antivirus zararli dasturlarni aniqlash, bloklash va olib tashlashga yordam beradi."
},
{
  keys: ["kiberxavfsizlik nima", "kiberxavfsizlik haqida"],
  answer: "Kiberxavfsizlik — kompyuterlar, tarmoqlar va ma'lumotlarni raqamli tahdidlardan himoya qilish sohasi."
},
{
  keys: ["phishing nima", "fishing hujumi nima"],
  answer: "Phishing — soxta xabar yoki sayt orqali parol va boshqa maxfiy ma'lumotlarni qo'lga kiritishga urinish."
},
{
  keys: ["ikki bosqichli himoya nima", "2fa nima"],
  answer: "Ikki bosqichli himoya hisobga kirishda paroldan tashqari qo'shimcha tasdiqlash usulini ham talab qiladi."
},
{
  keys: ["vpn nima", "vpn haqida"],
  answer: "VPN internet aloqasini shifrlash va IP manzilni boshqa server orqali ko'rsatishga yordam beradi."
},
{
  keys: ["ip manzil nima", "ip address nima"],
  answer: "IP manzil — tarmoqdagi qurilma yoki ulanishni aniqlash uchun ishlatiladigan raqamli manzil."
},
{
  keys: ["server nima", "server vazifasi"],
  answer: "Server boshqa qurilmalar yoki dasturlarga ma'lumot va xizmatlarni taqdim etadigan kompyuter yoki dastur."
},
{
  keys: ["bulutli texnologiya nima", "cloud computing nima"],
  answer: "Bulutli texnologiyalar internet orqali server, saqlash joyi va dasturlardan foydalanish imkonini beradi."
},
{
  keys: ["sun'iy intellekt modeli nima", "ai modeli nima"],
  answer: "AI modeli ma'lumotlardan o'rgangan qonuniyatlari asosida bashorat yoki natija yaratadigan tizimdir."
},
{
  keys: ["mashinali o'rganish nima", "machine learning nima"],
  answer: "Mashinali o'rganish — kompyuter tizimlarining ma'lumotlardan qonuniyatlarni o'rganish usuli."
},
{
  keys: ["neyron tarmoq nima", "neural network nima"],
  answer: "Neyron tarmoq ma'lumotlarni qayta ishlash uchun o'zaro bog'langan hisoblash birliklaridan foydalanadigan model."
},
{
  keys: ["chatbot nima", "chat bot nima"],
  answer: "Chatbot foydalanuvchi bilan matn yoki ovoz orqali muloqot qiladigan dastur."
},
{
  keys: ["prompt nima", "prompt degani nima"],
  answer: "Prompt — sun'iy intellektga vazifani tushuntirish yoki javob olish uchun beriladigan ko'rsatma."
},
{
  keys: ["ma'lumot nima", "data nima"],
  answer: "Ma'lumot — qayta ishlash, saqlash yoki tahlil qilish mumkin bo'lgan faktlar va belgilar."
},
{
  keys: ["algoritm murakkabligi nima", "big o nima"],
  answer: "Big O algoritm ishlash vaqti yoki xotira sarfi kirish hajmi ortishi bilan qanday o'zgarishini ifodalaydi."
},
{
  keys: ["git commit nima", "commit nima"],
  answer: "Git commit — loyihadagi o'zgarishlarning tarixga saqlangan holati."
},
{
  keys: ["git branch nima", "branch nima"],
  answer: "Git branch — asosiy koddan alohida yo'nalishda o'zgarishlar ustida ishlash imkonini beradi."
},
{
  keys: ["vscode nima", "visual studio code nima"],
  answer: "Visual Studio Code — dastur kodini yozish va tahrirlash uchun ishlatiladigan kod muharriri."
},
{
  keys: ["ide nima", "dasturlash muhiti nima"],
  answer: "IDE — kod yozish, ishga tushirish va xatolarni tekshirish vositalarini birlashtirgan dasturlash muhiti."
},
{
  keys: ["c plus plus nima", "c++ nima"],
  answer: "C++ — tizimli dasturlar, o'yinlar va yuqori unumdorlik talab qiladigan ilovalar yaratishda ishlatiladigan dasturlash tili."
},
{
  keys: ["java nima", "java dasturlash tili"],
  answer: "Java — turli platformalarda ishlaydigan dasturlar, server tizimlari va Android ilovalarini yaratishda qo'llanadigan dasturlash tili."
},
{
  keys: ["kotlin nima", "kotlin haqida"],
  answer: "Kotlin — Android ilovalari va boshqa dasturlarni yaratishda ishlatiladigan zamonaviy dasturlash tili."
},
{
  keys: ["php nima", "php haqida"],
  answer: "PHP — ko'pincha server tomonidagi veb-dasturlarni yaratishda ishlatiladigan dasturlash tili."
},
{
  keys: ["typescript nima", "typescript haqida"],
  answer: "TypeScript — JavaScriptga statik turlarni qo'shadigan dasturlash tili."
},
{
  keys: ["svg nima", "svg formati"],
  answer: "SVG — rasmlarni shakllar va chiziqlar yordamida tasvirlaydigan vektor grafikasi formati."
},
{
  keys: ["png nima", "png formati"],
  answer: "PNG — sifatni yo'qotmaydigan siqish va shaffof fonni qo'llab-quvvatlaydigan rasm formati."
},
{
  keys: ["jpeg nima", "jpg nima"],
  answer: "JPEG yoki JPG — fotosuratlarni saqlashda keng ishlatiladigan, odatda fayl hajmini kamaytiradigan rasm formati."
},
{
  keys: ["gif nima", "gif formati"],
  answer: "GIF — cheklangan ranglar palitrasiga ega rasm formati bo'lib, oddiy animatsiyalarni ham qo'llab-quvvatlaydi."
},
{
  keys: ["vektor grafika nima", "vektor rasm nima"],
  answer: "Vektor grafika tasvirni matematik shakllar orqali ifodalaydi va kattalashtirilganda odatda sifatini yo'qotmaydi."
},
{
  keys: ["3d grafika nima", "uch o'lchamli grafika"],
  answer: "3D grafika kenglik, balandlik va chuqurlikka ega obyektlarning raqamli tasvirini yaratadi."
},
{
  keys: ["animatsiya nima", "animatsiya haqida"],
  answer: "Animatsiya — tasvir yoki obyektlarni ketma-ket o'zgartirish orqali harakat taassurotini yaratish usuli."
},
{
  keys: ["sun'iy yo'ldosh interneti nima", "sun'iy yo'ldosh orqali internet"],
  answer: "Sun'iy yo'ldosh interneti ma'lumotlarni kosmosdagi aloqa yo'ldoshlari orqali uzatadi."
},
{
  keys: ["5g nima", "5g internet nima"],
  answer: "5G — mobil aloqa texnologiyasining beshinchi avlodi bo'lib, yuqori tezlik va kam kechikishni ta'minlashi mumkin."
},
{
  keys: ["qr kod nima", "qr code nima"],
  answer: "QR kod — kamera yordamida skanerlash mumkin bo'lgan, matn yoki havola kabi ma'lumotlarni saqlovchi ikki o'lchamli kod."
},
{
  keys: ["nfc nima", "nfc texnologiyasi"],
  answer: "NFC — qurilmalar juda yaqin masofada simsiz ma'lumot almashishi uchun ishlatiladigan texnologiya."
},
{
  keys: ["elektron tijorat nima", "e commerce nima"],
  answer: "Elektron tijorat — internet orqali mahsulot yoki xizmatlarni sotish va sotib olish."
},
{
  keys: ["raqamli marketing nima", "digital marketing nima"],
  answer: "Raqamli marketing — internet, ijtimoiy tarmoqlar va boshqa raqamli kanallar orqali mahsulot yoki xizmatlarni targ'ib qilish."
},
{
  keys: ["logo nima", "logotip nima"],
  answer: "Logotip — kompaniya, mahsulot yoki loyihani tanitishga xizmat qiladigan grafik belgi yoki yozuv."
},
{
  keys: ["ui dizayn nima", "ui nima"],
  answer: "UI dizayn — foydalanuvchi interfeysining tugmalar, ranglar, matn va boshqa ko'rinadigan qismlarini loyihalash."
},
{
  keys: ["ux dizayn nima", "ux nima"],
  answer: "UX dizayn — foydalanuvchining mahsulotdan foydalanish tajribasini qulay va tushunarli qilishga qaratilgan yondashuv."
},
{
  keys: ["wireframe nima", "sayt maketi nima"],
  answer: "Wireframe — sayt yoki ilovaning asosiy tuzilishi va elementlar joylashuvini ko'rsatadigan sodda maket."
},
{
  keys: ["prototip nima", "prototip haqida"],
  answer: "Prototip — mahsulotning ishlashini yoki ko'rinishini sinash uchun tayyorlangan dastlabki modeli."
},
{
  keys: ["ochiq kod nima", "open source nima"],
  answer: "Ochiq kodli dasturiy ta'minotning manba kodi litsenziya shartlariga muvofiq ko'rish, o'zgartirish va tarqatish uchun ochiq bo'ladi."
},
{
  keys: ["litsenziya nima dasturda", "dastur litsenziyasi"],
  answer: "Dasturiy litsenziya dasturdan qanday foydalanish, uni o'zgartirish yoki tarqatish mumkinligini belgilaydi."
},
{
  keys: ["mualliflik huquqi nima", "copyright nima"],
  answer: "Mualliflik huquqi ijodiy asarlar mualliflarining qonun bilan himoyalanadigan huquqlarini belgilaydi."
},
{
  keys: ["elektron kitob nima", "ebook nima"],
  answer: "Elektron kitob — telefon, planshet, kompyuter yoki elektron kitob o'quvchisida o'qiladigan raqamli kitob."
},
{
  keys: ["podkast nima", "podcast nima"],
  answer: "Podkast — odatda internet orqali tinglanadigan audio ko'rsatuv yoki uning epizodlari."
},
{
  keys: ["onlayn ta'lim nima", "masofaviy ta'lim nima"],
  answer: "Onlayn ta'lim internet orqali darslar, videolar va boshqa o'quv materiallaridan foydalanib bilim olish imkonini beradi."
},
{
  keys: ["mustaqil o'rganish nima", "mustaqil ta'lim"],
  answer: "Mustaqil o'rganish — o'z maqsadingni belgilab, kitoblar, kurslar va amaliy mashqlar orqali bilimni o'zing rivojlantirish."
},
{
  keys: ["dunyodagi eng uzun daryo", "eng uzun daryo qaysi"],
  answer: "Nil va Amazonka daryolari dunyodagi eng uzun daryo nomi uchun ko'p tilga olinadi. Natija o'lchash usuliga bog'liq."
},
{
  keys: ["afrika qayerda joylashgan", "afrika qit'asi"],
  answer: "Afrika — Yevropaning janubida va Osiyoning janubi-g'arbida joylashgan qit'a."
},
{
  keys: ["yevropa nima", "yevropa qit'asi"],
  answer: "Yevropa — asosan Shimoliy yarimsharda joylashgan qit'a."
},
{
  keys: ["antarktida nima", "antarktida haqida"],
  answer: "Antarktida — Yerning eng janubida joylashgan, katta qismi muz bilan qoplangan materik."
},
{
  keys: ["ekvator nima", "ekvator haqida"],
  answer: "Ekvator — Yerni Shimoliy va Janubiy yarimsharlarga ajratuvchi xayoliy chiziq."
},
{
  keys: ["globus nima", "globus haqida"],
  answer: "Globus — Yerning kichraytirilgan sharsimon modeli."
},
{
  keys: ["kompas nima", "kompas vazifasi"],
  answer: "Kompas yo'nalishlarni aniqlashga yordam beradi. Uning magnit mili odatda shimol-janub yo'nalishini ko'rsatadi."
},
{
  keys: ["sharq qayer", "asosiy yo'nalishlar"],
  answer: "Asosiy yo'nalishlar shimol, janub, sharq va g'arb hisoblanadi."
},
{
  keys: ["yer nega aylanadi", "yerning aylanishi"],
  answer: "Yer o'z o'qi atrofida aylangani uchun kun va tun almashadi."
},
{
  keys: ["yer quyosh atrofida qancha vaqtda aylanadi", "bir yil qancha davom etadi"],
  answer: "Yer Quyosh atrofidagi bir aylanishini taxminan 365,24 kunda yakunlaydi."
},
{
  keys: ["suv necha darajada muzlaydi", "suvning muzlash harorati"],
  answer: "Oddiy atmosfera bosimida toza suv 0°C atrofida muzlaydi."
},
{
  keys: ["suv necha darajada qaynaydi", "suvning qaynash harorati"],
  answer: "Oddiy atmosfera bosimida toza suv 100°C da qaynaydi."
},
{
  keys: ["muz nima", "muz qanday hosil bo'ladi"],
  answer: "Muz — suvning qattiq holati. Suv yetarlicha soviganda muzga aylanadi."
},
{
  keys: ["bug'lanish nima", "buglanish haqida"],
  answer: "Bug'lanish — suyuqlikning gaz holatiga o'tish jarayoni."
},
{
  keys: ["kondensatsiya nima", "kondensatsiya haqida"],
  answer: "Kondensatsiya — gaz yoki bug'ning suyuqlikka aylanish jarayoni."
},
{
  keys: ["metall nima", "metallar haqida"],
  answer: "Metallar odatda elektr va issiqlikni yaxshi o'tkazadigan, ko'pincha yaltiroq bo'lgan materiallardir."
},
{
  keys: ["plastmassa nima", "plastik nima"],
  answer: "Plastmassa — shakl berish mumkin bo'lgan, ko'pincha polimerlardan tayyorlanadigan material."
},
{
  keys: ["shisha qanday tayyorlanadi", "oyna nimadan yasaladi"],
  answer: "Oddiy shisha asosan qum tarkibidagi kremniy dioksidi va boshqa moddalarni yuqori haroratda eritish orqali tayyorlanadi."
},
{
  keys: ["qog'oz nimadan tayyorlanadi", "qog'oz qanday yasaladi"],
  answer: "Qog'oz ko'pincha yog'och yoki qayta ishlangan qog'ozdan olinadigan sellyuloza tolalaridan tayyorlanadi."
},
{
  keys: ["paxta nima", "paxta haqida"],
  answer: "Paxta — tolasi kiyim-kechak va boshqa matolar tayyorlashda ishlatiladigan o'simlik."
},
{
  keys: ["ipak nima", "ipak qanday olinadi"],
  answer: "Tabiiy ipak asosan ipak qurti lichinkasi hosil qiladigan pilladan olinadi."
},
{
  keys: ["asal qanday tayyorlanadi", "asal qayerdan olinadi"],
  answer: "Asalarilar gullardan nektar yig'ib, uni qayta ishlab asal hosil qiladi."
},
{
  keys: ["sutning foydasi", "sut nima beradi"],
  answer: "Sut oqsil va kalsiy kabi oziq moddalar manbai bo'lishi mumkin. Uning foydasi odamning ovqatlanishi va sog'lig'iga bog'liq."
},
{
  keys: ["tuxumning foydasi", "tuxum nima beradi"],
  answer: "Tuxum oqsil va boshqa oziq moddalarni beradi. Uni to'liq pishirib iste'mol qilish xavfsizroq."
},
{
  keys: ["non nimadan tayyorlanadi", "non qanday pishiriladi"],
  answer: "Non odatda un, suv, tuz va xamirturush yoki boshqa ko'taruvchi moddalar yordamida tayyorlanadi."
},
{
  keys: ["guruch nima", "guruch haqida"],
  answer: "Guruch — ko'plab mamlakatlarda asosiy oziq-ovqat sifatida iste'mol qilinadigan don mahsuloti."
},
{
  keys: ["shokolad nimadan tayyorlanadi", "shokolad haqida"],
  answer: "Shokolad kakao mahsulotlari va shakar kabi ingredientlardan tayyorlanadi. Sutli shokoladda sut ham bo'ladi."
},
{
  keys: ["muzqaymoq nimadan tayyorlanadi", "muzqaymoq haqida"],
  answer: "Muzqaymoq odatda sut yoki qaymoq, shakar va turli ta'm beruvchi mahsulotlarni muzlatib tayyorlanadi."
},
{
  keys: ["qahva nima", "qahva haqida"],
  answer: "Qahva qahva o'simligi urug'larini qovurib tayyorlanadigan ichimlik. Unda kofein bo'lishi mumkin."
},
{
  keys: ["choy nima", "choy haqida"],
  answer: "Choy choy o'simligi barglaridan tayyorlanadigan ichimlik. Ko'k va qora choy shu o'simlikdan olinadi."
},
{
  keys: ["dasturlashda xato nima", "bug nima dasturlashda"],
  answer: "Bug — dastur kutilganidek ishlamasligiga sabab bo'ladigan xato yoki nuqson."
},
{
  keys: ["algoritmga misol", "oddiy algoritm misoli"],
  answer: "Masalan, choy tayyorlash algoritmi: suvni qaynatish, choy solish, issiq suv quyish va damlash."
},
{
  keys: ["kompyuter qanday ishlaydi", "kompyuter ishlash prinsipi"],
  answer: "Kompyuter ma'lumotlarni qabul qiladi, protsessor yordamida ko'rsatmalarni bajaradi, xotirada saqlaydi va natijani chiqaradi."
},
{
  keys: ["protsessor nima", "cpu nima"],
  answer: "CPU — protsessor. U dastur ko'rsatmalarini bajaradi va kompyuterning asosiy hisoblash ishlarini amalga oshiradi."
},
{
  keys: ["gpu nima", "videokarta nima"],
  answer: "GPU — grafik hisoblashlarni bajarishga mo'ljallangan protsessor. U o'yinlar, tasvirlar va ayrim AI vazifalarida ishlatiladi."
},
{
  keys: ["motherboard nima", "ona plata nima"],
  answer: "Ona plata — kompyuter qismlarini o'zaro bog'laydigan asosiy elektron plata."
},
{
  keys: ["fayl nima", "fayl haqida"],
  answer: "Fayl — kompyuterda nom bilan saqlanadigan ma'lumotlar to'plami."
},
{
  keys: ["papka nima kompyuterda", "folder nima"],
  answer: "Papka fayllar va boshqa papkalarni tartibli saqlash uchun ishlatiladi."
},
{
  keys: ["operativ xotira va doimiy xotira farqi", "ram va ssd farqi"],
  answer: "RAM ishlayotgan dasturlar uchun vaqtinchalik xotira. SSD esa fayl va dasturlarni qurilma o'chirilgandan keyin ham saqlaydi."
},
{
  keys: ["internet tezligi nima bilan o'lchanadi", "mbps nima"],
  answer: "Internet tezligi ko'pincha bit/sekund bilan o'lchanadi. Mbps — soniyasiga megabit degani."
},
{
  keys: ["veb sayt nima", "veb sayt haqida"],
  answer: "Veb-sayt — internet orqali brauzerda ochiladigan, o'zaro bog'langan sahifalar yoki veb-ilovalar to'plami."
},
{
  keys: ["veb sahifa nima", "web page nima"],
  answer: "Veb-sahifa — brauzerda ochiladigan alohida hujjat yoki interfeys."
},
{
  keys: ["https nima", "http va https farqi"],
  answer: "HTTPS HTTP aloqasini TLS orqali shifrlaydi va serverning haqiqiyligini tekshirishga yordam beradi."
},
{
  keys: ["cookie nima brauzerda", "brauzer cookie nima"],
  answer: "Cookie — sayt brauzerda saqlashi mumkin bo'lgan kichik ma'lumot. U seans yoki sozlamalarni eslab qolishda ishlatiladi."
},
{
  keys: ["cache nima", "kesh nima"],
  answer: "Kesh — tezroq ishlash uchun tez-tez kerak bo'ladigan ma'lumotlarning vaqtinchalik saqlangan nusxasi."
},
{
  keys: ["parolni qanday himoya qilish", "parol xavfsizligi"],
  answer: "Uzun va noyob parol ishlat, uni boshqalarga bermagin va imkon bo'lsa ikki bosqichli tasdiqlashni yoq."
},
{
  keys: ["soxta saytni qanday aniqlash", "soxta sayt belgilari"],
  answer: "Sayt manzilini diqqat bilan tekshir, shubhali havolalarni ochma va kutilmagan sahifalarga parol yoki bank ma'lumotlarini kiritma."
},
{
  keys: ["internet odobi nima", "internetda odob"],
  answer: "Internet odobi — boshqalarga hurmat bilan munosabatda bo'lish, haqorat qilmaslik va shaxsiy ma'lumotlarni ruxsatsiz tarqatmaslik."
},
{
  keys: ["muallifni qanday ko'rsatish", "manbani ko'rsatish nima uchun kerak"],
  answer: "Manbani ko'rsatish ma'lumot qayerdan olinganini bildiradi va muallifning mehnatini hurmat qilishga yordam beradi."
},
{
  keys: ["kelajak kasblari", "kelajakda qaysi kasblar kerak"],
  answer: "Dasturlash, kiberxavfsizlik, ma'lumotlar tahlili, muhandislik va tibbiyot kabi sohalarda turli imkoniyatlar bor. Eng yaxshi tanlov qiziqish va ko'nikmalaringga bog'liq."
},
{
  keys: ["yangi tilni qanday o'rganish", "til o'rganish usullari"],
  answer: "Har kuni ozroq mashq qil, yangi so'zlarni takrorla, tingla, o'qi va o'rgangan tilingda gapirishga harakat qil."
},
{
  keys: ["Oybek", "men oybekman"],
  answer: "vatsapp bro qonday bu sizmi yani Xojimurodni ammasini o'g'li."
},
{
  keys: ["shapka", "men oybekman"],
  answer: "vatsapp soliha nima gap bez gap mi nimaga akangni shapkasini kiyib olding tez joyiga qo'y va rasm chiz iltimos soliha"
}

];

// Matematik ifodani xavfsiz hisoblash: eval ishlatilmaydi.
function calculate(text) {
  const match = text.match(
    /^(?:hisobla\s+)?(-?\d+(?:\.\d+)?(?:\s*[+\-*/%]\s*-?\d+(?:\.\d+)?)+)$/
  );

  if (!match) return null;

  const parts = match[1].match(/-?\d+(?:\.\d+)?|[+\-*/%]/g);
  if (!parts) return null;

  let result = Number(parts[0]);

  for (let i = 1; i < parts.length; i += 2) {
    const op = parts[i];
    const n = Number(parts[i + 1]);

    if ((op === "/" || op === "%") && n === 0) {
      return "Nolga bo'lish mumkin emas.";
    }

    if (op === "+") result += n;
    if (op === "-") result -= n;
    if (op === "*") result *= n;
    if (op === "/") result /= n;
    if (op === "%") result %= n;
  }

  return Number.isFinite(result)
    ? "Javob: " + result
    : "Bu misolni hisoblay olmadim.";
}

function getAnswer(question) {
  const q = normalize(question);

  if (
    q.includes("salom myai") ||
    q.includes("salom my ai") ||
    q === "salom" ||
    q.includes("assalomu alaykum")
  ) {
    return `Salom, ${OWNER}! 😊 Men shu yerdaman. Nima haqida gaplashamiz?`;
  }

  if (
    q.includes("men kimman") ||
    q.includes("ismim nima") ||
    q.includes("meni taniysanmi")
  ) {
    return `Sen ${OWNER}sаn! 😊 Men seni MyAI egasi sifatida taniyman.`;
  }

  if (
    q.includes("qalaysan") ||
    q.includes("qandaysan") ||
    q.includes("yaxshimisan")
  ) {
    return `Yaxshiman, ${OWNER}! 😊 O'zing qalaysan?`;
  }

  if (q.includes("nima qila olasan")) {
    return "Men dasturlash, fanlar va boshqa mavzulardagi bilimlar bazamdan javob beraman, oddiy hisob-kitob qilaman va suhbat tarixini saqlayman. Lekin tashqi AI modeli bo'lmagani uchun barcha savollarga javob bera olmayman.";
  }

  if (q.includes("soat necha") || q.includes("bugun sana")) {
    return new Date().toLocaleString("uz-UZ", {
      dateStyle: "full",
      timeStyle: "short"
    });
  }

  const math = calculate(q);
  if (math !== null) return math;

  let best = null;
  let bestScore = 0;

  for (const item of knowledge) {
    for (const key of item.keys) {
      const k = normalize(key);

      if (q.includes(k) && k.length > bestScore) {
        best = item;
        bestScore = k.length;
      }
    }
  }

  if (best) return best.answer;

  if (q.includes("rahmat")) {
    return `Arzimaydi, ${OWNER}! 😊`;
  }

  if (q.includes("xayr")) {
    return `Xayr, ${OWNER}! Yana suhbatlashamiz. 👋`;
  }

  return `${OWNER}, bu savolga hali bilimlar bazamda javob yo'q. Yangi savol-javobni knowledge ro'yxatiga qo'shib, meni o'rgatishimiz mumkin.`;
}

function renderHistory() {
  if (history.length) {
    history.forEach(item => {
      addMessage(item.text, item.role === "user" ? "user" : "ai");
    });
  } else {
    addMessage(
      `Salom, ${OWNER}! 😊 Men MyAI, sening shaxsiy yordamchingman.`,
      "ai"
    );
  }
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "uz-UZ";

  const voice = speechSynthesis.getVoices().find(
    v => v.lang.toLowerCase().startsWith("uz")
  );

  if (voice) utterance.voice = voice;

  utterance.onstart = () => {
    speaking = true;
    setStatus("MyAI gapiryapti...");
    clearInterval(mouthTimer);

    mouthTimer = setInterval(() => {
      mouth.style.height = speaking
        ? `${5 + Math.random() * 19}px`
        : "8px";
    }, 110);
  };

  utterance.onend = () => {
    speaking = false;
    clearInterval(mouthTimer);
    mouth.style.height = "8px";
    setStatus("Yana nima haqida gaplashamiz?");
  };

  speechSynthesis.speak(utterance);
}

async function sendMessage(value) {
  const question = value.trim();
  if (!question || busy) return;

  busy = true;
  addMessage(question, "user");
  remember("user", question);
  input.value = "";
  setStatus("MyAI javob tayyorlayapti...");

  const loading = addMessage("✦ Javob tayyorlanmoqda...", "ai");

  try {
    const answer = getAnswer(question);
    loading.textContent = answer;
    remember("assistant", answer);
    speak(answer);
  } catch (error) {
    loading.textContent = "Xatolik: " + error.message;
  } finally {
    busy = false;
    messages.scrollTop = messages.scrollHeight;
    input.focus();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "uz-UZ";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    micBtn.classList.add("listening");
    micBtn.textContent = "🔴";
    setStatus("Seni tinglayapman...");
  };

  recognition.onresult = event => {
    const text = event.results[0][0].transcript;
    input.value = text;
    sendMessage(text);
  };

  recognition.onend = () => {
    micBtn.classList.remove("listening");
    micBtn.textContent = "🎙️";
  };

  micBtn.addEventListener("click", () => {
    try {
      recognition.start();
    } catch {}
  });
} else {
  micBtn.addEventListener("click", () => {
    setStatus("Ovozli kiritish uchun Chrome yoki Edge brauzeridan foydalan.");
  });
}

renderHistory();
setStatus(`Salom, ${OWNER}! Men bilan suhbatlash 😊`);
