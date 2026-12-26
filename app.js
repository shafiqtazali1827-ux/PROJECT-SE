(() => {
'use strict';
/* LIVE AI: paste your Cloudflare Worker URL between the quotes so every visitor gets it */
const AI_URL = '';
const $ = s => document.querySelector(s);
const memory = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem('hl.' + k); return v === null ? (k in memory ? memory[k] : d) : JSON.parse(v); } catch { return k in memory ? memory[k] : d; } },
  set(k, v) { memory[k] = v; try { localStorage.setItem('hl.' + k, JSON.stringify(v)); } catch {} }
};
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* Every text is [English, Bahasa Melayu] */
const UI = {
  home:['Home','Utama'], simulator:['Simulator','Simulator'], guide:['Guide','Panduan'], profile:['Profile','Profil'],
  login:['Log in','Log masuk'], signup:['Sign up','Daftar'], signout:['Sign out / switch account','Log keluar / tukar akaun'],
  dark:['Dark mode','Mod gelap'], light:['Light mode','Mod cerah'], assistant:['AI assistant','Pembantu AI'],
  hero:['Move one hormone. Watch the body answer.','Ubah satu hormon. Lihat tindak balas badan.'],
  intro:['Explore how endocrine glands keep the body in balance, for KSSM Form 4 and Form 5 Biology.','Teroka cara kelenjar endokrin mengekalkan keseimbangan badan, untuk Biologi KSSM Tingkatan 4 dan 5.'],
  start:['Open the simulator','Buka simulator'], hormone:['Hormone','Hormon'], level:['Hormone level','Aras hormon'],
  low:['Low','Rendah'], normal:['Normal','Normal'], high:['High','Tinggi'], reset:['Reset to homeostasis','Set semula ke homeostasis'],
  view:['View','Paparan'], both:['Inside + outside','Dalam + luar'], inside:['Inside','Dalam'], outside:['Outside','Luar'], xray:['X-ray','Sinar-X'],
  source:['Source gland','Kelenjar penghasil'], target:['Target organ','Organ sasaran'],
  inbody:['Inside the body','Di dalam badan'], outbody:['Outside: what you may notice','Luaran: tanda yang mungkin dilihat'],
  feedback:['Feedback mechanism','Mekanisme maklum balas'], exam:['Exam note','Nota peperiksaan'],
  disclaimer:['Simplified study model. The slider is illustrative, not a clinical measurement. Check facts against your textbook.','Model pembelajaran yang dipermudah. Gelangsar hanya ilustrasi, bukan ukuran klinikal. Semak fakta dengan buku teks.'],
  name:['Username','Nama pengguna'], pin:['PIN (4 or more characters)','PIN (4 aksara atau lebih)'], role:['Role','Peranan'],
  student:['Student','Pelajar'], teacher:['Teacher','Guru'], guest:['Continue as guest demo student','Teruskan sebagai pelajar demo'],
  demo:['Guest demo student','Pelajar demo'], local:['Accounts stay in this browser only. Do not reuse a real password.','Akaun disimpan dalam pelayar ini sahaja. Jangan guna kata laluan sebenar.'],
  badname:['Enter a username and a PIN of 4 or more characters.','Masukkan nama pengguna dan PIN 4 aksara atau lebih.'],
  taken:['That username exists. Log in instead.','Nama pengguna sudah wujud. Sila log masuk.'],
  wrong:['Username or PIN is incorrect.','Nama pengguna atau PIN salah.'],
  explored:['Hormones explored','Hormon diteroka'], none:['None yet. Open the simulator.','Belum ada. Buka simulator.'],
  close:['Close','Tutup'], send:['Send','Hantar'], ask:['Ask about hormones','Tanya tentang hormon'],
  q1:['Explain this hormone','Terangkan hormon ini'], q2:['Low vs high feedback','Maklum balas rendah vs tinggi'], q3:['SPM exam tip','Tip peperiksaan SPM'],
  endpoint:['Backend URL (optional)','URL bahagian belakang (pilihan)'], save:['Save','Simpan'],
  offline:['Offline study notes','Nota belajar luar talian'], live:['Live AI','AI langsung'], wait:['Thinking…','Sedang berfikir…'],
  fail:['Could not reach the AI, so here are offline notes.','AI tidak dapat dihubungi, jadi ini nota luar talian.'],
  model:['Live body model','Model badan langsung'], play:['Play from low to high','Mainkan dari rendah ke tinggi'], stop:['Stop','Henti'],
  urine:['Urine','Air kencing'], nosign:['No obvious signs','Tiada tanda ketara'],
  quiz:['Quiz','Kuiz'], dashboard:['Teacher dashboard','Papan pemuka guru'], begin:['Start 10-question quiz','Mula kuiz 10 soalan'], next:['Next','Seterusnya'],
  qgland:['Which gland or organ secretes this hormone?','Kelenjar atau organ manakah merembeskan hormon ini?'], qjob:['What does this hormone do?','Apakah fungsi hormon ini?'], qlow:['A low level of which hormone causes this?','Aras rendah hormon manakah menyebabkan keadaan ini?'],
  right:['Correct!','Betul!'], notyet:['Not quite. The correct answer is marked ✓.','Belum tepat. Jawapan betul ditanda ✓.'], score:['Score','Skor'], history:['My quiz results','Keputusan kuiz saya'],
  saved:['Result saved in this browser.','Keputusan disimpan dalam pelayar ini.'], sending:['Sending to your teacher…','Menghantar kepada guru…'], sent:['Result sent to your teacher.','Keputusan dihantar kepada guru.'], unsent:['Saved here, but not sent to your teacher.','Disimpan di sini, tetapi tidak dihantar kepada guru.'],
  code:['Teacher code','Kod guru'], loadclass:['Load class results','Muatkan keputusan kelas'], localonly:['Showing results from this browser only.','Menunjukkan keputusan dalam pelayar ini sahaja.'], classdata:['Class results','Keputusan kelas'], loadfail:['Could not load. Check the code and Worker setup.','Gagal dimuatkan. Semak kod dan tetapan Worker.'],
  students:['Students','Pelajar'], attempts:['Attempts','Cubaan'], average:['Average','Purata'], latest:['Latest','Terkini'], best:['Best','Terbaik'], change:['Change since first','Perubahan sejak cubaan pertama'],
  reteach:['Topics to reteach (weakest first)','Topik untuk diulang ajar (paling lemah dahulu)'], support:['Needs support','Perlu bantuan'], csv:['Download CSV','Muat turun CSV'], nodata:['No results yet.','Belum ada keputusan.'],
  error:['This view could not load. Try again.','Paparan ini tidak dapat dimuatkan. Cuba lagi.']
};

/* s: source, t: target, lo/hi: [inside, outside] */
const H = [
{id:'insulin',name:['Insulin','Insulin'],s:'pancreas',t:['liver','muscle'],
 gland:['Pancreas (beta cells, islets of Langerhans)','Pankreas (sel beta, pulau Langerhans)'],
 job:['Lowers blood glucose: cells take up glucose; liver and muscles store it as glycogen.','Merendahkan glukosa darah: sel menyerap glukosa; hati dan otot menyimpannya sebagai glikogen.'],
 lo:[['Blood glucose stays high; glucose appears in urine.','Glukosa darah kekal tinggi; glukosa hadir dalam air kencing.'],['Thirst, frequent urination, tiredness (diabetes mellitus).','Dahaga, kerap kencing, keletihan (diabetes melitus).']],
 hi:[['Glucose leaves the blood quickly; blood glucose falls too low.','Glukosa keluar daripada darah dengan cepat; glukosa darah terlalu rendah.'],['Hunger, shaking, sweating, dizziness.','Lapar, menggeletar, berpeluh, pening.']],
 fb:['Negative feedback: high glucose triggers insulin; as glucose returns to normal, secretion falls.','Maklum balas negatif: glukosa tinggi merangsang insulin; apabila glukosa kembali normal, rembesan berkurang.'],
 ex:['Insulin turns glucose into glycogen. Do not confuse glycogen with glucagon.','Insulin menukar glukosa kepada glikogen. Jangan keliru antara glikogen dengan glukagon.']},
{id:'glucagon',name:['Glucagon','Glukagon'],s:'pancreas',t:['liver'],
 gland:['Pancreas (alpha cells)','Pankreas (sel alfa)'],
 job:['Raises blood glucose: the liver breaks glycogen down into glucose.','Menaikkan glukosa darah: hati menguraikan glikogen kepada glukosa.'],
 lo:[['Less glycogen is broken down; blood glucose may fall.','Kurang glikogen diuraikan; glukosa darah boleh menurun.'],['Weakness or dizziness, especially when fasting.','Lemah atau pening, terutama ketika berpuasa.']],
 hi:[['The liver releases more glucose into the blood.','Hati membebaskan lebih banyak glukosa ke dalam darah.'],['Signs of high blood glucose, such as thirst.','Tanda glukosa darah tinggi, seperti dahaga.']],
 fb:['Negative feedback: low glucose triggers glucagon; rising glucose reduces it. It opposes insulin.','Maklum balas negatif: glukosa rendah merangsang glukagon; kenaikan glukosa mengurangkannya. Ia berlawanan dengan insulin.'],
 ex:['Glucagon acts when glucose is gone: glycogen to glucose.','Glukagon bertindak apabila glukosa berkurang: glikogen kepada glukosa.']},
{id:'adrenaline',name:['Adrenaline','Adrenalina'],s:'adrenal',t:['heart','liver','muscle'],
 gland:['Adrenal gland (medulla)','Kelenjar adrenal (medula)'],
 job:['Prepares the body for fight or flight.','Menyediakan badan untuk bertindak cemas (lawan atau lari).'],
 lo:[['Weaker emergency response: heart rate and glucose rise less.','Tindak balas cemas lemah: denyutan jantung dan glukosa kurang meningkat.'],['Little change at rest; slower response to stress.','Sedikit perubahan ketika rehat; tindak balas tekanan perlahan.']],
 hi:[['Faster heartbeat, higher blood pressure and blood glucose; more blood to muscles.','Denyutan jantung, tekanan darah dan glukosa meningkat; lebih banyak darah ke otot.'],['Pounding heart, rapid breathing, dilated pupils, sweating, pale skin.','Jantung berdebar, pernafasan laju, anak mata membesar, berpeluh, kulit pucat.']],
 fb:['Released on nerve signals during stress; secretion falls when the stress ends.','Dirembeskan atas isyarat saraf ketika tekanan; rembesan berkurang apabila tekanan tamat.'],
 ex:['Link each effect to supplying muscles with more oxygen and glucose.','Kaitkan setiap kesan dengan bekalan oksigen dan glukosa kepada otot.']},
{id:'thyroxine',name:['Thyroxine','Tiroksina'],s:'thyroid',t:['liver','muscle','heart'],
 gland:['Thyroid gland','Kelenjar tiroid'],
 job:['Controls metabolic rate, growth and development; needs iodine.','Mengawal kadar metabolisme, pertumbuhan dan perkembangan; memerlukan iodin.'],
 lo:[['Low metabolic rate and slow heartbeat.','Kadar metabolisme rendah dan denyutan jantung perlahan.'],['Weight gain, tiredness, feeling cold; stunted development in children (cretinism).','Berat badan naik, letih, berasa sejuk; perkembangan terbantut pada kanak-kanak (kretinisme).']],
 hi:[['High metabolic rate and fast heartbeat.','Kadar metabolisme tinggi dan denyutan jantung laju.'],['Weight loss, feeling hot, sweating, restlessness.','Berat badan turun, berasa panas, berpeluh, gelisah.']],
 fb:['Pituitary TSH stimulates the thyroid; high thyroxine inhibits TSH (negative feedback).','TSH pituitari merangsang tiroid; tiroksina tinggi merencat TSH (maklum balas negatif).'],
 ex:['Iodine deficiency can cause goitre.','Kekurangan iodin boleh menyebabkan goiter.']},
{id:'adh',name:['Antidiuretic hormone (ADH)','Hormon antidiuresis (ADH)'],s:'pituitary',t:['kidney'],
 gland:['Posterior pituitary (ADH is made in the hypothalamus)','Pituitari posterior (ADH dihasilkan di hipotalamus)'],
 job:['Increases water reabsorption in the distal convoluted tubule and collecting duct.','Meningkatkan penyerapan semula air di tubul berlingkar distal dan duktus pengumpul.'],
 lo:[['Less water is reabsorbed.','Kurang air diserap semula.'],['Large volume of dilute urine, thirst (diabetes insipidus).','Air kencing cair dan banyak, dahaga (diabetes insipidus).']],
 hi:[['More water is reabsorbed; blood is diluted.','Lebih banyak air diserap semula; darah menjadi cair.'],['Small volume of concentrated urine.','Air kencing sedikit dan pekat.']],
 fb:['Negative feedback: high blood osmotic pressure raises ADH; normal pressure lowers it.','Maklum balas negatif: tekanan osmosis darah tinggi menaikkan ADH; tekanan normal menurunkannya.'],
 ex:['State the chain: osmoreceptors, pituitary, ADH, kidney tubule permeability, urine.','Nyatakan urutan: osmoreseptor, pituitari, ADH, ketelapan tubul ginjal, air kencing.']},
{id:'gh',name:['Growth hormone','Hormon pertumbuhan'],s:'pituitary',t:['bone','muscle'],
 gland:['Anterior pituitary','Pituitari anterior'],
 job:['Stimulates growth of bones and muscles.','Merangsang pertumbuhan tulang dan otot.'],
 lo:[['Slower protein synthesis and bone growth.','Sintesis protein dan pertumbuhan tulang perlahan.'],['Dwarfism if deficient during childhood.','Kekerdilan jika kurang semasa kanak-kanak.']],
 hi:[['Excessive growth of bone and tissue.','Pertumbuhan tulang dan tisu berlebihan.'],['Gigantism in childhood; acromegaly in adults.','Kegergasian pada kanak-kanak; akromegali pada orang dewasa.']],
 fb:['Regulated by the hypothalamus, with negative feedback.','Dikawal oleh hipotalamus, dengan maklum balas negatif.'],
 ex:['The age at which the excess or shortage occurs matters.','Umur semasa berlakunya lebihan atau kekurangan adalah penting.']},
{id:'oestrogen',name:['Oestrogen','Estrogen'],s:'ovary',t:['uterus','bone'],
 gland:['Ovary','Ovari'],
 job:['Develops female secondary sexual characteristics and repairs the endometrium.','Membentuk ciri seks sekunder perempuan dan membaiki endometrium.'],
 lo:[['Endometrium thickens poorly; bone loss over time.','Endometrium kurang menebal; kehilangan tulang lama-kelamaan.'],['Irregular or absent menstruation; delayed puberty.','Haid tidak teratur atau tiada; akil baligh lewat.']],
 hi:[['Endometrium thickens more.','Endometrium semakin menebal.'],['Possible heavy menstruation or breast tenderness.','Haid mungkin banyak atau payudara sakit.']],
 fb:['Mostly negative feedback on the pituitary; a high peak before ovulation gives positive feedback and an LH surge.','Kebanyakannya maklum balas negatif pada pituitari; paras puncak sebelum ovulasi memberi maklum balas positif dan lonjakan LH.'],
 ex:['Know how FSH, LH, oestrogen and progesterone interact in the menstrual cycle.','Fahami interaksi FSH, LH, estrogen dan progesteron dalam kitar haid.']},
{id:'testosterone',name:['Testosterone','Testosteron'],s:'testis',t:['muscle','bone'],
 gland:['Testis','Testis'],
 job:['Supports sperm production and male secondary sexual characteristics.','Membantu penghasilan sperma dan ciri seks sekunder lelaki.'],
 lo:[['Reduced sperm production.','Penghasilan sperma berkurang.'],['Delayed puberty, less muscle and body hair.','Akil baligh lewat, kurang otot dan bulu badan.']],
 hi:[['Pituitary hormone release is suppressed; sperm production may fall.','Rembesan hormon pituitari direncat; penghasilan sperma boleh berkurang.'],['Acne, more body hair.','Jerawat, lebih banyak bulu badan.']],
 fb:['Negative feedback: high testosterone inhibits the hypothalamus and pituitary.','Maklum balas negatif: testosteron tinggi merencat hipotalamus dan pituitari.'],
 ex:['LH stimulates testosterone secretion; FSH supports sperm formation.','LH merangsang rembesan testosteron; FSH membantu pembentukan sperma.']}
];

/* Each measure: [English, Malay, value at 0%, 50%, 100%]. Illustrative scale, not real units. */
const LIVE = {
  insulin:{m:[['Blood glucose','Glukosa darah',90,50,12],['Glycogen stored','Glikogen disimpan',10,50,90]],dot:'#d99a00',lo:['thirst'],hi:['sweat','shake']},
  glucagon:{m:[['Blood glucose','Glukosa darah',22,50,88],['Liver glycogen','Glikogen hati',90,60,15]],dot:'#d99a00',lo:['shake'],hi:['thirst']},
  adrenaline:{m:[['Blood glucose','Glukosa darah',40,50,85],['Heart rate','Kadar denyutan jantung',35,45,95]],dot:'#d99a00',lo:[],hi:['sweat','pale','wide']},
  thyroxine:{m:[['Metabolic rate','Kadar metabolisme',12,50,92],['Heart rate','Kadar denyutan jantung',30,50,85]],lo:['cold','shake'],hi:['hot','sweat']},
  adh:{m:[['Water in blood','Air dalam darah',20,50,80],['Urine volume','Isi padu air kencing',95,50,12],['Urine concentration','Kepekatan air kencing',10,50,92]],dot:'#2b8fe0',lo:['thirst'],hi:[]},
  gh:{m:[['Growth rate','Kadar pertumbuhan',10,50,95],['Protein synthesis','Sintesis protein',20,50,85]],lo:[],hi:[]},
  oestrogen:{m:[['Endometrium thickness','Ketebalan endometrium',12,50,85],['Bone protection','Perlindungan tulang',20,55,75]],lo:[],hi:[]},
  testosterone:{m:[['Sperm production','Penghasilan sperma',15,70,35],['Muscle building','Pembinaan otot',20,50,80]],lo:[],hi:[]}
};
const SIGNS = {sweat:['Sweating','Berpeluh'],thirst:['Thirsty','Dahaga'],shake:['Shaking','Menggeletar'],cold:['Feels cold','Berasa sejuk'],hot:['Feels hot','Berasa panas'],pale:['Pale skin','Kulit pucat'],wide:['Dilated pupils','Anak mata membesar']};
let timer = null;
function stop() { clearInterval(timer); timer = null; const b = $('#play'); if (b) b.textContent = u('play'); }
function play() {
  if (timer) return stop();
  state.level = 0; $('#play').textContent = u('stop');
  timer = setInterval(() => {
    const slider = $('#level');
    if (!slider || state.level >= 100) return stop();
    state.level += 2; slider.value = state.level; update();
  }, 200);
}
function live() {
  const c = LIVE[state.h], L = state.level, b = band(), signs = b === 'low' ? c.lo : b === 'high' ? c.hi : [];
  const at = m => Math.round(L <= 50 ? m[2] + (m[3] - m[2]) * L / 50 : m[3] + (m[4] - m[3]) * (L - 50) / 50);
  const has = k => signs.includes(k);
  let inside = '';
  if (c.dot) {
    const dots = Array.from({ length: Math.round(at(c.m[0]) / 3) }, (_, i) => `<circle class="dot" style="animation-delay:-${((performance.now() / 1000 + i * .37) % 4).toFixed(2)}s" cy="${22 + i * 23 % 57}" r="5" fill="${c.dot}"/>`).join('');
    inside += `<svg viewBox="0 0 260 100" aria-hidden="true"><rect y="12" width="260" height="76" rx="20" fill="#b4232f" opacity=".3"/>${dots}</svg>`;
  }
  inside += c.m.map(m => `<label class="meter">${t(m)}: ${at(m)}/100<meter min="0" max="100" value="${at(m)}"></meter></label>`).join('');
  const skin = has('pale') ? '#eee0d6' : has('hot') ? '#e8907a' : has('cold') ? '#b9c4dc' : '#d9a57b';
  const eye = has('wide') ? 7 : 3.5;
  const drops = has('sweat') ? [[55,55],[145,62],[100,35]].map(([x, y]) => `<path class="drop" style="animation-delay:-${(performance.now() / 1000 % 1.4).toFixed(2)}s" d="M${x} ${y}q-7 12 0 14q7-2 0-14" fill="#4bb3f0"/>`).join('') : '';
  const mouth = signs.length ? 'M85 125q15-10 30 0' : 'M85 118q15 12 30 0';
  let cup = '';
  if (state.h === 'adh') {
    const h = at(c.m[1]) * .9, col = `hsl(48 95% ${Math.round(85 - at(c.m[2]) * .5)}%)`;
    cup = `<rect x="178" y="${150 - h}" width="44" height="${h}" fill="${col}"/><path d="M176 55v97h48V55" fill="none" stroke="currentColor" stroke-width="3"/><text x="200" y="170" text-anchor="middle" fill="currentColor" font-size="13">${u('urine')}</text>`;
  }
  const outside = `<svg viewBox="0 0 ${cup ? 240 : 200} 180" role="img" aria-label="${signs.map(k => t(SIGNS[k])).join(', ') || u('nosign')}"><g class="${has('shake') ? 'shake' : ''}"><path d="M45 180q5-35 55-35t55 35z" fill="var(--organ)"/><circle cx="100" cy="85" r="58" fill="${skin}"/><path d="M45 70Q55 20 100 22t55 48q-55-30-110 0z" fill="#3b2a22"/><g fill="#1b1b1b"><circle cx="80" cy="88" r="${eye}"/><circle cx="120" cy="88" r="${eye}"/></g><path d="${mouth}" fill="none" stroke="#5a2b20" stroke-width="3"/></g>${drops}${cup}</svg>
  <p>${signs.map(k => `<span class="chip">${t(SIGNS[k])}</span>`).join('') || u('nosign')}</p>`;
  const part = (k, x) => `<div><h3>${u(k)}</h3>${x}</div>`;
  return `<h2>${u('model')}</h2><div class="live">${state.view === 'outside' ? '' : part('inside', inside)}${state.view === 'inside' ? '' : part('outside', outside)}</div>`;
}

const state = { lang: store.get('lang', 'en'), h: 'insulin', level: 50, view: 'both', chat: [], mode: 'login', msg: '', user: '' };
const t = p => p[state.lang === 'bm' ? 1 : 0];
const u = k => t(UI[k]);
const hormone = () => H.find(h => h.id === state.h) || H[0];
const band = () => state.level < 35 ? 'low' : state.level > 65 ? 'high' : 'normal';
const session = () => store.get('session', null);
const who = () => session() || { name: u('demo'), role: 'student', guest: true };
const exploredKey = () => 'seen.' + (session()?.name.toLowerCase() || '*guest');
function markSeen() { const s = store.get(exploredKey(), []); if (!s.includes(state.h)) store.set(exploredKey(), [...s, state.h]); }
const btn = (act, label, extra = '') => `<button type="button" data-act="${act}" ${extra}>${label}</button>`;

const ORGANS = {
  pituitary:['<circle cx="100" cy="42" r="5"/>'],
  thyroid:['<path d="M88 82q12 9 24 0v12q-12-7-24 0z"/>'],
  heart:['<path d="M106 136c-20-13-11-31 0-18 11-13 22 4 0 18z"/>'],
  liver:['<path d="M70 147q30-10 46 4-16 22-46 18z"/>'],
  pancreas:['<path d="M90 182q22-12 40-6-12 14-40 12z"/>'],
  adrenal:['<path d="M72 184l10-12 8 12zM112 184l8-12 10 12z"/>'],
  kidney:['<ellipse cx="80" cy="196" rx="9" ry="14"/><ellipse cx="122" cy="196" rx="9" ry="14"/>'],
  muscle:['<ellipse cx="50" cy="145" rx="8" ry="24"/><ellipse cx="150" cy="145" rx="8" ry="24"/>'],
  bone:['<rect x="78" y="280" width="9" height="100" rx="4"/><rect x="114" y="280" width="9" height="100" rx="4"/>'],
  uterus:['<path d="M88 222h26l-8 24h-10z"/>', 'repro'],
  ovary:['<circle cx="80" cy="228" r="6"/><circle cx="122" cy="228" r="6"/>', 'repro'],
  testis:['<ellipse cx="94" cy="262" rx="6" ry="9"/><ellipse cx="108" cy="262" rx="6" ry="9"/>', 'repro']
};
const POS = {pituitary:[100,42],thyroid:[100,90],heart:[106,128],liver:[88,157],pancreas:[108,180],adrenal:[81,180],kidney:[122,196],muscle:[150,145],bone:[118,310],uterus:[101,232],ovary:[80,228],testis:[101,262]};
const NAMES = {pituitary:['Pituitary','Pituitari'],thyroid:['Thyroid','Tiroid'],heart:['Heart','Jantung'],liver:['Liver','Hati'],pancreas:['Pancreas','Pankreas'],adrenal:['Adrenal gland','Kelenjar adrenal'],kidney:['Kidney','Ginjal'],muscle:['Muscle','Otot'],bone:['Bone','Tulang'],uterus:['Uterus','Uterus'],ovary:['Ovary','Ovari'],testis:['Testis','Testis']};

function figure() {
  const h = hormone(), hidden = state.view === 'outside';
  const organs = Object.entries(ORGANS).map(([id, [shape, kind]]) => {
    const cls = id === h.s ? 'src' : h.t.includes(id) ? 'tgt' : '';
    if (hidden || (kind === 'repro' && !cls)) return '';
    return `<g class="organ ${cls}"><title>${t(NAMES[id])}</title>${shape}</g>`;
  }).join('');
  const flow = hidden ? '' : h.t.map(id => `<path class="flow" style="--speed:${(2.4 - state.level / 50).toFixed(2)}s;stroke-width:${1 + state.level / 35}" d="M${POS[h.s]}Q100 ${(POS[h.s][1] + POS[id][1]) / 2 + 30} ${POS[id]}"/>`).join('');
  const bones = state.view === 'xray' ? '<path class="bones" d="M100 70V245M70 115q30 14 60 0M68 135q32 14 64 0M70 155q30 14 60 0M72 100L45 200M128 100l27 100M80 245h40M85 250l-3 140M115 250l3 140"/>' : '';
  return `<svg class="${state.view === 'xray' ? 'xray' : ''}" viewBox="0 0 200 420" role="img" aria-label="${t(h.name)}: ${t(NAMES[h.s])} → ${h.t.map(i => t(NAMES[i])).join(', ')}">
  <path class="skin" d="M100 15c25 0 28 25 22 45l-9 16v10l29 10q14 8 17 40l10 80-14 3-17-75-6 35 8 70-6 160h-22l-10-140h-4L88 409H66l-6-160 8-70-6-35-17 75-14-3 10-80q3-32 17-40l29-10V76l-9-16c-6-20-3-45 22-45z"/>${bones}${organs}${flow}</svg>`;
}

function effects() {
  const h = hormone(), b = band();
  const pair = b === 'low' ? h.lo : b === 'high' ? h.hi : [
    ['Level is balanced: ' + h.job[0], 'Aras seimbang: ' + h.job[1]],
    ['No unusual signs; homeostasis is maintained.', 'Tiada tanda luar biasa; homeostasis dikekalkan.']];
  const card = (k, x) => `<section class="panel"><h3>${u(k)}</h3><p>${t(x)}</p></section>`;
  return (state.view === 'outside' ? '' : card('inbody', pair[0])) + (state.view === 'inside' ? '' : card('outbody', pair[1])) + card('feedback', h.fb) + card('exam', h.ex);
}

function update() {
  $('#readout').textContent = `${state.level}% · ${u(band())}`;
  $('#level').setAttribute('aria-valuetext', `${state.level}%, ${u(band())}`);
  $('#figure').innerHTML = figure();
  $('#effects').innerHTML = effects();
  $('#live').innerHTML = live();
}

const go = r => { if (location.hash === '#' + r) render(); else location.hash = r; };
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const apiBase = () => (AI_URL || store.get('endpoint', '')).replace(/\/+$/, '');
const isTeacher = () => session()?.role === 'teacher';
const byId = id => H.find(h => h.id === id);
const label = (type, k) => type === 'gland' ? t(NAMES[k]) : t(type === 'job' ? byId(k).job : byId(k).name);
function startQuiz() {
  const all = shuffle(H.flatMap(h => ['gland', 'job', 'low'].filter(type => !(type === 'low' && ['adrenaline', 'glucagon'].includes(h.id))).map(type => ({ type, h: h.id })))).slice(0, 10);
  const items = all.map(q => {
    const answer = q.type === 'gland' ? byId(q.h).s : q.h;
    const pool = [...new Set(H.map(h => q.type === 'gland' ? h.s : h.id))].filter(k => k !== answer);
    return { ...q, answer, opts: shuffle([answer, ...shuffle(pool).slice(0, 3)]) };
  });
  state.quiz = { items, i: 0, pick: null, score: 0, topics: {}, status: 'saved' };
  render();
}
function answer(k) {
  const z = state.quiz; if (!z || z.pick !== null) return;
  const q = z.items[z.i], ok = k === q.answer, r = z.topics[q.h] || [0, 0];
  z.pick = k; z.score += ok; z.topics[q.h] = [r[0] + ok, r[1] + 1];
  render();
}
async function nextQuestion() {
  const z = state.quiz; if (!z || z.pick === null) return;
  z.i++; z.pick = null;
  if (z.i < z.items.length) return render();
  const p = who(), rec = { n: p.name, s: z.score, of: z.items.length, t: Date.now(), h: z.topics };
  if (p.guest || p.role !== 'student') return render();
  store.set('results', [...store.get('results', []), rec].slice(-500));
  if (!apiBase()) return render();
  z.status = 'sending'; render();
  try {
    const res = await fetch(apiBase() + '/results', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rec), signal: AbortSignal.timeout(15000) });
    z.status = res.ok ? 'sent' : 'unsent';
  } catch { z.status = 'unsent'; }
  if (state.quiz === z && route() === 'quiz') render();
}
function quizPage() {
  const z = state.quiz;
  if (!z) return `<h1>${u('quiz')}</h1>${btn('begin', u('begin'), 'class="primary"')}`;
  if (z.i >= z.items.length) return `<h1>${u('score')}: ${z.score}/${z.items.length}</h1><p>${who().guest || isTeacher() ? '' : u(z.status)}</p>${btn('begin', u('begin'), 'class="primary"')}`;
  const q = z.items[z.i], h = byId(q.h), done = z.pick !== null;
  return `<h1>${u('quiz')} ${z.i + 1}/${z.items.length}</h1><section class="panel"><h2>${u('q' + q.type)}</h2><p><b>${t(q.type === 'low' ? h.lo[1] : h.name)}</b></p>
  <div class="options">${q.opts.map(k => btn('answer', (done && k === q.answer ? '✓ ' : done && k === z.pick ? '✗ ' : '') + label(q.type, k), `data-id="${k}" ${done ? 'disabled' : ''}`)).join('')}</div>
  ${done ? `<p role="status">${u(z.pick === q.answer ? 'right' : 'notyet')} ${t(h.ex)}</p>${btn('next', u('next'), 'class="primary"')}` : ''}</section>`;
}
const records = () => state.data || store.get('results', []);
function summary() {
  const groups = {}, topics = {};
  [...records()].sort((a, b) => a.t - b.t).forEach(r => {
    (groups[String(r.n).trim().toLowerCase()] ||= []).push(r);
    Object.entries(r.h || {}).forEach(([id, [c, n]]) => { if (!byId(id)) return; const x = topics[id] ||= [0, 0]; x[0] += c; x[1] += n; });
  });
  const pct = r => Math.round(100 * r.s / r.of);
  const rows = Object.values(groups).map(a => ({ name: a.at(-1).n, count: a.length, latest: pct(a.at(-1)), best: Math.max(...a.map(pct)), change: pct(a.at(-1)) - pct(a[0]), avg: Math.round(a.reduce((x, r) => x + pct(r), 0) / a.length) })).sort((a, b) => a.avg - b.avg);
  const weak = Object.entries(topics).map(([id, [c, n]]) => ({ id, p: Math.round(100 * c / n) })).sort((a, b) => a.p - b.p);
  return { rows, weak, total: records().length, mean: records().length ? Math.round(records().reduce((x, r) => x + pct(r), 0) / records().length) : 0 };
}
function dashboardPage() {
  const d = summary();
  const tile = (k, v) => `<div class="panel"><span class="muted">${u(k)}</span><h2>${v}</h2></div>`;
  return `<h1>${u('dashboard')}</h1>
  <form id="classform" class="row"><label>${u('code')} <input name="code" type="password" required></label><button class="primary">${u('loadclass')}</button></form>
  <p role="status">${u(state.dataMsg || (state.data ? 'classdata' : 'localonly'))}</p>
  <div class="live">${tile('students', d.rows.length)}${tile('attempts', d.total)}${tile('average', d.mean + '%')}</div>
  ${d.total ? `<section class="panel table"><table><thead><tr>${['name','attempts','average','latest','best','change'].map(k => `<th>${u(k)}</th>`).join('')}</tr></thead><tbody>${d.rows.map(r => `<tr><th>${esc(r.name)}${r.avg < 50 ? ` <span class="chip">${u('support')}</span>` : ''}</th><td>${r.count}</td><td>${r.avg}%</td><td>${r.latest}%</td><td>${r.best}%</td><td>${r.change > 0 ? '+' : ''}${r.change}</td></tr>`).join('')}</tbody></table></section>
  <section class="panel"><h2>${u('reteach')}</h2>${d.weak.map(w => `<label class="meter">${t(byId(w.id).name)}: ${w.p}%<meter min="0" max="100" low="50" high="75" optimum="100" value="${w.p}"></meter></label>`).join('')}</section>${btn('csv', u('csv'))}` : `<p>${u('nodata')}</p>`}`;
}
async function loadClass(code) {
  state.data = null; state.dataMsg = 'loadfail';
  try {
    const res = await fetch(apiBase() + '/results', { headers: { 'X-Teacher-Code': code }, signal: AbortSignal.timeout(15000) });
    const body = await res.json();
    if (apiBase() && res.ok && Array.isArray(body.results)) { state.data = body.results; state.dataMsg = ''; }
  } catch {}
  if (route() === 'dashboard') render();
}
function downloadCSV() {
  const cell = v => `"${String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  const lines = [['name', 'score', 'out_of', 'date'], ...records().map(r => [r.n, r.s, r.of, new Date(r.t).toISOString()])];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
  a.download = 'results.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const views = {
  quiz: () => quizPage(),
  dashboard: () => dashboardPage(),
  login: () => loginPage(),
  home: () => `<h1>${u('hero')}</h1><p>${u('intro')}</p><p><a class="btn primary" href="#simulator">${u('start')}</a></p><div class="row">${H.map(h => btn('pick', t(h.name), `data-id="${h.id}"`)).join('')}</div>`,
  simulator: () => { const h = hormone(); return `<h1>${t(h.name)}</h1><div class="sim">
    <div class="panel"><div id="figure"></div><p class="key">${u('source')}: <b>${t(NAMES[h.s])}</b><br>${u('target')}: <b>${h.t.map(i => t(NAMES[i])).join(', ')}</b></p></div>
    <div><section class="panel"><label for="pick">${u('hormone')}</label> <select id="pick">${H.map(x => `<option value="${x.id}" ${x === h ? 'selected' : ''}>${t(x.name)}</option>`).join('')}</select>
    <p><b>${t(h.gland)}</b><br>${t(h.job)}</p>
    <label for="level">${u('level')}: <output id="readout"></output></label><input id="level" type="range" min="0" max="100" value="${state.level}">
    <div class="row">${btn('reset', u('reset'))}${btn('play', u('play'), 'id="play"')}</div>
    <p>${u('view')}</p><div class="row" role="group" aria-label="${u('view')}">${['both','inside','outside','xray'].map(v => btn('view', u(v), `data-id="${v}" aria-pressed="${state.view === v}"`)).join('')}</div></section>
    <section class="panel" id="live"></section><div id="effects"></div></div></div>`; },
  guide: () => `<h1>${u('guide')}</h1><div class="panel table"><table><thead><tr><th>${u('hormone')}</th><th>${u('source')}</th><th>${u('target')}</th><th>${u('inbody')}</th></tr></thead><tbody>${H.map(h => `<tr><th>${btn('pick', t(h.name), `data-id="${h.id}"`)}</th><td>${t(h.gland)}</td><td>${h.t.map(i => t(NAMES[i])).join(', ')}</td><td>${t(h.job)}</td></tr>`).join('')}</tbody></table></div>`,
  profile: () => { const p = who(), seen = store.get(exploredKey(), []); return `<h1>${u('profile')}</h1><section class="panel"><h2>${esc(p.name)}</h2><p>${u(p.role === 'teacher' ? 'teacher' : 'student')}</p><h3>${u('explored')}: ${seen.length}/${H.length}</h3><p>${H.filter(h => seen.includes(h.id)).map(h => t(h.name)).join(', ') || u('none')}</p><h3>${u('history')}</h3><p>${store.get('results', []).filter(r => r.n === p.name).slice(-5).map(r => `${new Date(r.t).toLocaleDateString(state.lang === 'bm' ? 'ms-MY' : 'en-MY')}: ${r.s}/${r.of}`).join('<br>') || u('nodata')}</p><div class="row">${p.guest ? btn('auth', u('login') + ' / ' + u('signup')) : btn('signout', u('signout'))}</div></section>`; }
};

/* First-time visitors see the login page until they sign in or choose guest */
const route = () => { const r = location.hash.slice(1); if (!session() && !store.get('guest', false)) return 'login'; return Object.hasOwn(views, r) && !(r === 'login' && session()) && !(r === 'dashboard' && !isTeacher()) ? r : 'home'; };
function render() {
  stop();
  const r = route(), dark = document.documentElement.dataset.theme === 'dark';
  try {
    document.documentElement.lang = state.lang === 'bm' ? 'ms' : 'en';
    $('#nav').innerHTML = Object.keys(views).filter(k => k !== 'login' && r !== 'login' && (k !== 'dashboard' || isTeacher())).map(k => `<a href="#${k}" ${k === r ? 'aria-current="page"' : ''}>${u(k)}</a>`).join('');
    $('#tools').innerHTML = ['en','bm'].map(l => btn('lang', l.toUpperCase(), `data-id="${l}" aria-pressed="${state.lang === l}"`)).join('') +
      btn('theme', u(dark ? 'light' : 'dark')) + (r === 'login' ? '' : btn(session() ? 'go' : 'auth', session() ? esc(session().name) : u('login')) + btn('ai', u('assistant'), 'class="primary"'));
    $('#foot').textContent = u('disclaimer');
    if (r === 'simulator') markSeen();
    $('#main').innerHTML = views[r]();
    if (r === 'simulator') update();
  } catch (e) {
    console.error(e);
    $('#main').innerHTML = `<p role="alert">${UI.error[state.lang === 'bm' ? 1 : 0]}</p><a href="#home">${UI.home[0]} / ${UI.home[1]}</a>`;
  }
}

/* Demo-only PIN check: this is not real security */
const hash = s => [...s].reduce((a, c) => Math.imul(a ^ c.codePointAt(0), 16777619) >>> 0, 2166136261);
function loginPage() {
  const m = state.mode;
  return `<div class="login"><div><h1>KSSM Hormone Lab</h1><h2>${u('hero')}</h2><p>${u('intro')}</p></div>
  <section class="panel"><div class="row">${['login','signup'].map(k => btn('mode', u(k), `data-id="${k}" aria-pressed="${m === k}"`)).join('')}</div>
  <form id="authform"><label>${u('name')}<input name="user" autocomplete="username" maxlength="30" value="${esc(state.user)}" required></label>
  <label>${u('pin')}<input name="pin" type="password" autocomplete="${m === 'login' ? 'current' : 'new'}-password" minlength="4" required></label>
  ${m === 'signup' ? `<label>${u('role')}<select name="role"><option value="student">${u('student')}</option><option value="teacher">${u('teacher')}</option></select></label>` : ''}
  <p role="alert">${state.msg ? u(state.msg) : ''}</p><button class="primary">${u(m)}</button></form>
  <hr>${btn('guest', u('guest'))}<p class="muted">${u('local')}</p></section></div>`;
}
function submitAuth(f) {
  const name = f.get('user').trim(), pin = f.get('pin'), key = name.toLowerCase();
  const users = store.get('users', {}), found = Object.hasOwn(users, key) ? users[key] : null;
  state.msg = !name || pin.length < 4 || key === '__proto__' ? 'badname' : state.mode === 'signup' ? (found ? 'taken' : '') : (!found || found.pin !== hash(key + pin) ? 'wrong' : '');
  state.user = name;
  if (state.msg) return render();
  const user = found || { name, role: f.get('role'), pin: hash(key + pin) };
  if (!found) store.set('users', { ...users, [key]: user });
  store.set('session', { name: user.name, role: user.role });
  state.user = ''; state.quiz = null; state.data = null; state.dataMsg = ''; go('home');
}

function offline(q, id) {
  const s = q.toLowerCase(), words = s.split(/[^a-z]+/);
  const h = H.find(x => words.includes(x.id) || x.name.some(n => s.includes(n.toLowerCase()))) || H.find(x => x.id === id) || hormone();
  const head = `${t(h.name)}: `;
  if (/exam|spm|tip|peperiksaan/.test(s)) return head + t(h.ex);
  if (/feedback|maklum|low|high|rendah|tinggi/.test(s)) return `${head}${t(h.fb)}\n${u('low')}: ${t(h.lo[0])}\n${u('high')}: ${t(h.hi[0])}`;
  return `${head}${t(h.gland)}. ${t(h.job)}`;
}
function drawAI() {
  const url = (AI_URL || store.get('endpoint', ''));
  $('#ai').setAttribute('aria-label', u('assistant'));
  $('#ai').innerHTML = `<div class="row">${btn('close', u('close'))}<h2>${u('assistant')}</h2></div><p class="muted">${u(url ? 'live' : 'offline')}: ${t(hormone().name)}</p>
  <div class="row">${['q1','q2','q3'].map(k => btn('quick', u(k), `data-id="${k}"`)).join('')}</div>
  <div class="log" role="log">${state.chat.map(m => `<p class="${m.role === 'user' ? 'me' : ''}">${esc(m.key ? u(m.key) : m.q !== undefined ? offline(m.q, m.id) : m.content)}</p>`).join('')}</div>
  <form id="askform" class="row"><input name="q" aria-label="${u('ask')}" placeholder="${u('ask')}" maxlength="500" required><button class="primary">${u('send')}</button></form>
  ${AI_URL ? '' : `<form id="endform"><label>${u('endpoint')}<input name="url" type="url" value="${esc(url)}" placeholder="https://…workers.dev"></label><button>${u('save')}</button></form>`}`;
  const log = $('#ai .log'); log.scrollTop = log.scrollHeight;
}
let busy = false;
async function ask(q, key) {
  if (busy || !q.trim()) return;
  const history = state.chat.filter(m => m.content).slice(-6).map(({ role, content }) => ({ role, content }));
  const url = (AI_URL || store.get('endpoint', '')), h = hormone();
  /* Quick prompts keep their key, and offline replies keep the question, so both re-translate */
  state.chat.push({ role: 'user', key, content: q });
  if (!url) { state.chat.push({ role: 'assistant', q, id: h.id }); return drawAI(); }
  const reply = { role: 'assistant', key: 'wait' };
  state.chat.push(reply); busy = true; drawAI();
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, lang: state.lang, hormone: h.id, level: state.level, history }), signal: AbortSignal.timeout(30000) });
    const data = await res.json();
    if (!res.ok || !data.reply) throw new Error('bad reply');
    delete reply.key; reply.content = data.reply;
  } catch { reply.key = 'fail'; state.chat.push({ role: 'assistant', q, id: h.id }); }
  busy = false; drawAI();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const { act, id } = b.dataset;
  if (act === 'lang') { state.lang = id; store.set('lang', id); render(); }
  if (act === 'theme') { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; store.set('theme', n); render(); }
  if (act === 'pick') { state.h = id; state.level = 50; if (route() === 'simulator') render(); else location.hash = 'simulator'; }
  if (act === 'play') play();
  if (act === 'reset') { stop(); state.level = 50; $('#level').value = 50; update(); }
  if (act === 'view') { state.view = id; render(); }
  if (act === 'go') location.hash = 'profile';
  if (act === 'auth') { state.msg = ''; go('login'); }
  if (act === 'begin') startQuiz();
  if (act === 'answer') answer(id);
  if (act === 'next') nextQuestion();
  if (act === 'csv') downloadCSV();
  if (act === 'guest') { store.set('guest', true); state.msg = ''; go('home'); }
  if (act === 'mode') { state.mode = id; state.msg = ''; render(); }
  if (act === 'signout') { store.set('session', null); store.set('guest', false); state.msg = ''; state.mode = 'login'; state.chat = []; state.quiz = null; state.data = null; state.dataMsg = ''; go('login'); }
  if (act === 'ai') { drawAI(); $('#ai').showModal(); }
  if (act === 'close') b.closest('dialog').close();
  if (act === 'quick') ask(u(id), id);
});
document.addEventListener('input', e => { if (e.target.id === 'level') { stop(); state.level = Number(e.target.value); update(); } });
document.addEventListener('change', e => { if (e.target.id === 'pick') { state.h = e.target.value; state.level = 50; render(); } });
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  if (e.target.id === 'authform') submitAuth(f);
  if (e.target.id === 'classform') loadClass(f.get('code'));
  if (e.target.id === 'askform') ask(f.get('q'));
  if (e.target.id === 'endform') { store.set('endpoint', f.get('url').trim()); drawAI(); }
});
addEventListener('hashchange', () => { render(); $('#main').focus(); });
render();
})();
