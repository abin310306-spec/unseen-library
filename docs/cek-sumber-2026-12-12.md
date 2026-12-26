# Cek sumber v0.2, 12 Des 2026

Claude membuka semua tautan Wikipedia yang sebelumnya `checked_on: null` (126 sumber di 122 item v0.2) dan 35 tautan koneksi bersumber, lalu membandingkan isi artikel dengan ringkasan dan alasan koneksi.

## Hasil

- 127 tautan langsung ke artikel yang benar.
- 3 tautan diperbaiki: `Whale_song` → `Whale_vocalization`, `Scheele's_Green` → `Scheele's_green`, `Leang_Tedongnge` (tidak ada artikelnya) → `Caves_in_the_Maros-Pangkep_karst`.
- Item v0.2 sekarang punya `checked_on: 2026-12-12`, `sources_checked: true`, dan `sources_checked_by: "claude"` (dibuka AI, belum dibuka kurator manusia). Field `supports` diisi dari isi artikel.
- 30 dari 35 koneksi bersumber didukung artikelnya (`source_checked: true`). 5 sisanya tetap `false`, lihat di bawah.
- 61 ringkasan punya klaim yang tidak ada atau bertentangan dengan artikel. `review_status` semua item tetap `needs_human_review`; ringkasannya belum diubah.

Catatan per klaim di bawah ditulis oleh pemeriksa (AI) dalam bahasa Inggris, dari salinan artikel Wikipedia yang dibaca lewat WebFetch.

## Tindak lanjut 25 Des 2026

- 18 ringkasan di Prioritas 1 ditulis ulang oleh AI setelah artikel Wikipedia-nya dibaca lagi. Item yang diubah punya `summary_revised_on`.
- 5 koneksi bersumber yang belum didukung sekarang punya alasan baru, dan dua di antaranya memakai `source_url` lain. 6 koneksi lain yang ikut memuat klaim lama juga ditulis ulang. Semuanya punya `reason_revised_on`.
- Tiga catatan di bawah ternyata keliru: definisi sesium memang diadopsi pada 1967 (artikel Second), gas arsen dari jamur didukung artikel Scheele's green, dan peran album paus 1970 didukung artikel albumnya.
- Prioritas 2 belum dikerjakan. Semua `review_status` tetap `needs_human_review` sampai dibaca manusia.

## Prioritas 1: bertentangan atau usang

Klaim di ringkasan ini bertentangan dengan artikel atau sudah ketinggalan. Sebaiknya ringkasannya diperbaiki sebelum dipamerkan.

- **atomic-clock** (Jam atom)
  - Article dates the caesium definition to 1968, not 1967 (and prior definition was ephemeris/tropical year, not Earth rotation)
  - Height figure: article cites 1 mm separation (2021 JILA), not 'a few centimetres'
- **axolotl** (Axolotl yang menumbuhkan kembali kakinya)
  - 'Larval for life' overstated: article notes metamorphosis can be induced (e.g. thyroid hormone/iodine)
- **dead-sea-scrolls** (Gulungan Laut Mati)
  - Discoveries dated 1946-1956 with first find between Nov 1946 and Feb 1947, not strictly 'from 1947'
- **esperanto** (Esperanto, bahasa yang dirancang untuk damai)
  - 'Grammar without exceptions' is overstated; article notes some irregularities (e.g. suffix -um-)
- **henry-molaison** (H.M., pria yang tak bisa membuat ingatan baru)
  - 'Most of hippocampus' is a simplification: anterior two-thirds removed; 2014 study found about half survived
- **javanese-script** (Aksara Jawa dan kisah Aji Saka)
  - Article calls the two figures 'emissaries', not servants, and presents the lines as glosses rather than a poem
  - 20 letters applies to modern Javanese; original set had 33
- **komodo** (Komodo yang bisa bertelur tanpa jantan)
  - Not both in 2006: Sungai (London Zoo) laid eggs in late 2005; Flora (Chester Zoo) reported Dec 2006 with 7 of 11 eggs hatching; hatching of Sungai's eggs not stated
- **kryptos** (Kryptos, patung sandi di halaman CIA)
  - K4 status outdated: article reports 2025 auction of the K4 solution and journalists finding the plaintext, confirmed by Sanborn; not publicly released
- **mauveine** (Mauve, warna dari obat yang gagal)
  - Coal tar not mentioned (article says he oxidised aniline)
  - Article says 'among the first' mass-produced synthetic dyes, not the first commercially successful one
- **mummy-brown** (Cokelat mumi, cat dari mumi sungguhan)
  - Popularity dated mid-18th to 19th century, not from the 16th century (only a 1594 mention)
  - Burne-Jones buried a single tube; story is 'reported'
- **project-xanadu** (Project Xanadu, web yang tak pernah jadi)
  - Nelson coining 'hypertext' not stated in article
  - Transclusions always linked to original source not stated
  - 'Almost never released' overstated: article lists releases in 1998, 2007, 2014
- **run-island** (Pulau Run, ditukar dengan Manhattan)
  - Article does not frame it as the Dutch giving up a claim to New Amsterdam; says English kept Manhattan, occupied in 1664
- **scheeles-green** (Hijau Scheele, warna yang beracun)
  - Article does not link green wallpaper to Napoleon's death; says he died of stomach cancer
  - Mould-released arsenic gas is presented as a theory, not established
- **tardigrade** (Tardigrada, beruang air yang nyaris tak bisa mati)
  - Size: most are 0.05-0.5 mm but the largest species reach about 1.3 mm, so 'under 1 mm' is not universal
- **the-scream** (Langit merah dalam lukisan Jeritan)
  - 1893 dating is disputed in the article (diary entry dated 1892; Munch Museum version possibly 1910)
  - 'Purely inner expression' not stated as such; article lists psychological readings (panic attack, sister's commitment)
- **trap-streets** (Jalan jebakan: kebohongan sengaja di peta)
  - Agloe only listed; story of a store built there taking the name is not in the article
  - Store built at site taking the name is not supported: article says a general store claim needs citation and residents say it was a fishing lodge renamed Agloe Lodge
- **variolation** (Variolasi, vaksinasi sebelum vaksin)
  - India's early practice is disputed in the article (no evidence in cited texts)
  - Article notes inoculation reported in Wales earlier, so Montagu was not the sole introduction
- **whale-song** (Nyanyian paus bungkuk)
  - Song spreading between populations not stated; article says non-overlapping regions sing entirely different songs
  - Album's role in Save the Whales campaign not mentioned (only 1970 CRM Records release)
  - Single song lasts up to ~30 min; hours refers to repetition

## Prioritas 2: tidak disebut di artikel

Klaimnya mungkin benar, tapi artikel Wikipedia yang dipakai tidak menyebutnya. Pilihannya: tambah sumber kedua, atau pangkas klaim dari ringkasan.

- **analytical-engine** (Mesin Analitik Babbage dan catatan Ada Lovelace)
  - Lovelace imagining the engine composing music is not mentioned
- **anechoic-chamber** (Ruang anekoik, tempat paling sunyi)
  - John Cage's Harvard visit not mentioned
  - Hearing two sounds (nervous system and blood circulation) not mentioned
- **boids** (Boids: kawanan dari tiga aturan)
  - Film use is described as flocks/swarms (e.g. Batman Returns 1992), not explicitly 'crowds'
- **borobudur** (Borobudur, buku yang dibaca dengan berjalan)
  - Monument functioning like an illustrated book is interpretive; article says it guides pilgrims but not 'scripture'
- **catenary** (Gaudí dan model rantai terbalik)
  - Gaudí and his inverted weighted string models are not mentioned anywhere in the article
- **change-blindness** (Kebutaan perubahan)
  - Blinks not mentioned (flicker, saccades and brief interruptions are)
  - Famous face-to-face person-swap (door study) not described in body; only a phone-call speaker swap (Fenn et al.)
- **checker-shadow** (Ilusi bayangan papan catur)
  - Cylinder shadow and automatic brain correction not mentioned
  - Effect cannot be switched off not stated
- **coelacanth** (Ikan purba yang ternyata hidup di Manado)
  - 1938 South Africa capture not described in article (only 'Between 1938 and 1975, 84 specimens were caught' and Courtenay-Latimer named as discoverer, no place)
- **commonplace-book** (Buku umum: menyalin kutipan sebagai cara berpikir)
  - Practice dates from antiquity; Renaissance is a peak of popularity, not the start
- **cuneiform** (Aksara paku Mesopotamia)
  - Early tablets described as accounting records generally; grain and livestock rations not specifically stated
  - Article says fires destroying storage places preserved tablets, not specifically collapsing libraries
- **dandy-horse** (Sepeda tanpa pedal dari Mannheim)
  - Article frames horse shortage/fodder as motivation 'at least in part', not cost of feed, and does not call the link uncertain
- **echolocation** (Ekolokasi: melihat dengan gema)
  - Article mentions mouth sounds generally, not tongue clicks specifically
- **enigma** (Mesin Enigma dan pemecah kodenya)
  - Alan Turing and British bombe machines not described in article text (only in references); 'breaking it every day' not stated
- **flocking** (Murmurasi: ribuan burung tanpa pemimpin)
  - Starlings 'turning in unison like one body' not explicitly stated
  - 'No leader' only as 'no central coordination'; article also discusses leadership-change models
- **four-thirty-three** (4′33″, karya musik tanpa nada)
  - Coughing not mentioned as an example (wind, rain, audience whispers are)
- **gamelan** (Gamelan dan Debussy)
  - Article says direct gamelan influence on Debussy's works is unproven, though it is often discussed
- **gecko-feet** (Kaki tokek yang menempel tanpa lem)
  - Hanging from glass ceilings / upside down not stated (article only says climbing walls/vertical surfaces)
- **gps-relativity** (GPS yang harus menghitung relativitas Einstein)
  - Separate gravitational (faster) and velocity (slower) components not quantified
  - Kilometre-scale position error if uncorrected not stated
- **guugu-yimithirr** (Bahasa tanpa kiri dan kanan)
  - Needing to always know where north is, even indoors, not stated (article notes 'purity' of geographic directions is disputed)
- **indigo** (Indigo, biru dari daun)
  - Java not named specifically (only Southeast Asian nations generally)
- **jaquet-droz-automata** (Boneka penulis Jaquet-Droz)
  - Built 1768-1774, not strictly the 1770s
  - Builders were Pierre and Henri-Louis Jaquet-Droz plus Jean-Frédéric Leschot, not Jaquet-Droz alone
  - 'Any text' is limited to custom text up to 40 letters
- **lascaux** (Gua Lascaux)
  - Breath not named: article blames CO2, heat, humidity from 1,200 visitors/day; later mould attributed to soil exposed by workmen
  - Age given as 17,000-22,000 years, not simply ~17,000
- **leang-tedongnge** (Lukisan babi tertua di gua Sulawesi)
  - URL lama tidak ada; diganti ke artikel 'Caves in the Maros-Pangkep karst'. Klaim 'lukisan hewan tertua saat diumumkan' belum dicek di artikel itu.
- **magnetoreception** (Burung yang bisa merasakan medan magnet)
  - Idea that birds may 'see' north/the field is not stated (article describes a light-dependent chemical process; also notes inner-ear evidence)
- **mandelbrot-set** (Himpunan Mandelbrot)
  - Partly: article dates first images to 1978 (Brooks-Matelski) and 1980 (Mandelbrot) and ties popularity to mid-1980s PCs, but does not say it could only be seen once computers were fast enough
- **mechanical-turk** (Turk, robot catur yang ternyata berisi manusia)
  - Amazon's micro-work service named after it is not mentioned in the article
- **microwave-oven** (Microwave dan cokelat yang meleleh di saku)
  - Article says candy bar, not specifically chocolate, and ties it to an active radar set rather than explicitly a magnetron
  - No refrigerator-size comparison; article gives about 1.8 m tall, 340 kg
- **palm-leaf-manuscripts** (Lontar, naskah dari daun palem)
  - Soot/lampblack not mentioned; article says natural colourings/ink applied to the grooves
  - Humid air not named; article cites rot from moisture, insects, mould
- **penicillin** (Penisilin dan cawan yang lupa dicuci)
  - Returning from holiday not mentioned
  - Dish left out / bacteria killed around mould colony not described
  - Oxford team made progress in 1940-41 but article notes lab could not produce usable amounts
- **phyllotaxis** (Spiral Fibonacci di bunga matahari)
  - Example counts 34 and 55 not given
  - Pine cone spiral counts being Fibonacci not stated (pine cones only mentioned as spirals)
  - Golden angle framed as result of primordia jostling at meristem, not stated as each primordium growing at that angle
- **pioneer-plaque** (Plakat Pioneer)
  - Rationale that hydrogen unit is understandable anywhere is implied, not explicitly stated
- **pliny-the-younger** (Surat Plinius Muda tentang Vesuvius)
  - Watching from across the bay (Misenum) not stated in body
  - Umbrella-pine-shaped cloud not mentioned
- **polynesian-navigation** (Navigasi Polinesia tanpa instrumen)
  - 1976 Hōkūleʻa voyage to Tahiti not found in article (mentions 1978 capsizing and 1980 voyage only)
- **prime-meridian** (Mengapa garis bujur nol lewat Greenwich)
  - Majority vote of participating nations not stated
  - Reason that many sea charts already used Greenwich not stated
- **prussian-blue** (Biru Prusia, sintetis karena kecelakaan)
  - 'Much cheaper than ultramarine' only implied (says it replaced expensive ultramarine)
- **quinine** (Kina, obat malaria dari kulit pohon)
  - Andes not mentioned (says cinchona native to Peru)
  - Seeds taken specifically to Java in 19th century not stated (says Indonesian plantations)
  - 'Most of world quinine before WWII' only loosely supported: article says Dutch dominated world markets, gives no share
- **quipu** (Quipu, catatan dari simpul tali)
  - 'Inca had no writing as we know it' not stated directly; article frames quipu's writing status as debated
- **rosetta-stone** (Batu Rosetta)
  - Causal 'because the Greek was readable' oversimplifies: article credits Philae obelisk names and Young/de Sacy, notes texts don't match word for word
- **tambora-1815** (Tambora 1815 dan tahun tanpa musim panas)
  - Name not tied specifically to Europe and North America; impacts described across Northern Hemisphere
- **voronoi** (Diagram Voronoi)
  - Giraffe coat pattern not mentioned
  - Mud cracks not mentioned
  - Schools and signal-tower coverage not mentioned (only shop customer areas and wireless network capacity)
- **waggle-dance** (Tarian goyang lebah madu)
  - Article calls von Frisch a Nobel laureate but does not state the 1973 shared Nobel Prize
- **wallace-line** (Garis Wallace, batas tak terlihat di Nusantara)
  - Ternate essay on natural selection sent to Darwin is not mentioned
  - Article does not explicitly say Wallace himself noted the Bali-Lombok contrast (it describes the strait contrast generally)
- **zettelkasten** (Zettelkasten, otak kedua dari kartu)
  - Luhmann calling the box a thinking/communication partner not stated in body (only in a cited essay title)

## Koneksi yang sumbernya tidak mendukung alasan

Selesai 25 Des 2026: kelimanya sudah diberi alasan baru dan sekarang `source_checked: true`. Catatan asli 12 Des: tetap `source_checked: false`. Pilihannya: ganti `source_url`, atau ubah `basis` jadi `interpretive` (label Tafsiran).

- **c146** godel-incompleteness → turing-machine (Turing_machine): Gödel mentioned (answered Hilbert's completeness/consistency questions in 1930) but article does not tie Turing's machine to Gödel's incompleteness results
- **c451** memex → project-xanadu (Project_Xanadu): Article mentions Bush's memex only as namesake of a company, not as Nelson's cited inspiration
- **c312** pompeii → pliny-the-younger (Pliny_the_Younger): Article does not mention Pompeii or call the letters the only eyewitness written account.
- **c145** godel-incompleteness → geb (G%C3%B6del,_Escher,_Bach): Gödel is one of the three named figures, but the article names strange loops as the central theme and mentions incompleteness only as an analogy; 'backbone' claim unsupported.
- **c138** coastline-paradox → mandelbrot-set (Coastline_paradox): 1967 Britain paper on fractional dimension is supported, but article mentions the Mandelbrot set only as a contrast, not as the same idea.
