// SPDX-License-Identifier: Apache-2.0
//
// Balinese calendar computation (Pawukon + Saka/Sasih).
//
// The Pawukon, wewaran and Sasih/Saka algorithm (pivots, pangunaratri every
// 63 days, nampih sasih rules, Sistem Kalender 1993-2003 window) is a
// dependency-free port of balinese-date-js-lib 0.4.3
// (c) Ida Bagus Putu Peradnya Dinata, Apache License 2.0
// https://github.com/peradnya/balinese-date-js-lib
//
// This module has no GNOME imports so it can be tested with plain Node.

const MS_DAY = 86400000;

/** Calendar day number (days since 1970-01-01) for a local y/m/d. */
export function dayNumber(year, month0, day) {
    return Math.floor(Date.UTC(year, month0, day) / MS_DAY);
}

export function dayNumberOfDate(date) {
    return dayNumber(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Local Date (midnight) for a day number. */
export function dateOfDayNumber(n) {
    const u = new Date(n * MS_DAY);
    return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate());
}

const mod = (a, b) => ((a % b) + b) % b;

// ---------------------------------------------------------------- names

export const WUKU = ['Sinta', 'Landep', 'Ukir', 'Kulantir', 'Tolu', 'Gumbreg',
    'Wariga', 'Warigadean', 'Julungwangi', 'Sungsang', 'Dungulan', 'Kuningan',
    'Langkir', 'Medangsia', 'Pujut', 'Pahang', 'Krulut', 'Merakih', 'Tambir',
    'Medangkungan', 'Matal', 'Uye', 'Menail', 'Prangbakat', 'Bala', 'Ugu',
    'Wayang', 'Klawu', 'Dukut', 'Watugunung'];

// index 0 = Paing because Redite Sinta (pawukon day 0) is Paing.
const PANCA = [
    {name: 'Paing', urip: 9, kupih: 3},
    {name: 'Pon', urip: 7, kupih: 4},
    {name: 'Wage', urip: 4, kupih: 5},
    {name: 'Kliwon', urip: 8, kupih: 1},
    {name: 'Umanis', urip: 5, kupih: 2},
];
const SAPTA = [
    {name: 'Redite', urip: 5, kertaAji: 6, kupih: 3},
    {name: 'Soma', urip: 4, kertaAji: 4, kupih: 4},
    {name: 'Anggara', urip: 3, kertaAji: 3, kupih: 5},
    {name: 'Buda', urip: 7, kertaAji: 6, kupih: 6},
    {name: 'Wraspati', urip: 8, kertaAji: 5, kupih: 7},
    {name: 'Sukra', urip: 6, kertaAji: 7, kupih: 1},
    {name: 'Saniscara', urip: 9, kertaAji: 8, kupih: 2},
];
const EKA = ['', 'Luang'];
const DWI = ['Menga', 'Pepet'];
const TRI = ['Pasah', 'Beteng', 'Kajeng'];
const CATUR = ['Sri', 'Laba', 'Jaya', 'Menala'];
const SAD = ['Tungleh', 'Aryang', 'Urukung', 'Paniron', 'Was', 'Maulu'];
const ASTA = ['Sri', 'Indra', 'Guru', 'Yama', 'Ludra', 'Brahma', 'Kala', 'Uma'];
const SANGA = ['Dangu', 'Jangur', 'Gigis', 'Nohan', 'Ogan', 'Erangan',
    'Urungan', 'Tulus', 'Dadi'];
const DASA = ['Pandita', 'Pati', 'Suka', 'Duka', 'Sri', 'Manuh', 'Manusa',
    'Raja', 'Dewa', 'Raksasa'];
const INGKEL = ['Wong', 'Sato', 'Mina', 'Manuk', 'Taru', 'Buku'];
const INGKEL_HINT = {
    Wong: 'urusan manusia',
    Sato: 'hewan berkaki empat',
    Mina: 'ikan / hewan air',
    Manuk: 'unggas / burung',
    Taru: 'pohon / kayu',
    Buku: 'tanaman beruas (bambu, tebu)',
};
const JEJEPAN = ['Mina', 'Taru', 'Sato', 'Patra', 'Wong', 'Paksi'];
const LINTANG = ['Gajah', 'Kiriman', 'Jung Sarat', 'Atiwa Tiwa', 'Sangka Tikel',
    'Bubu Bolong', 'Sungenge', 'Uluku', 'Pedati', 'Kuda', 'Gajah Mina', 'Bade',
    'Magelut', 'Pagelangan', 'Kala Sungsang', 'Kukus', 'Asu', 'Kartika', 'Naga',
    'Angsa Angrem', 'Panah', 'Patrem', 'Lembu', 'Depat', 'Tangis', 'Salah Ukur',
    'Perahu Pegat', 'Puwuh Atarung', 'Lawean', 'Kelapa', 'Yuyu', 'Lumbung',
    'Kumba', 'Udang', 'Begoong'];
const PANCASUDA = ['Lebu Katiup Angin', 'Wisesa Segara', 'Tunggak Semi',
    'Satria Wibawa', 'Sumur Sinaba', 'Satria Wirang', 'Bumi Kapetak'];
const RAKAM = ['Nuju Pati', 'Kala Tinantang', 'Demang Kandhuruwan',
    'Sanggar Waringin', 'Mantri Sinaroja', 'Macan Katawan'];
const WATEK_ALIT = ['Lintah', 'Uler', 'Gajah', 'Lembu'];
const WATEK_MADYA = ['Wong', 'Gajah', 'Watu', 'Buta', 'Suku'];
const PARARASAN = ['Laku Pandita Sakti', 'Aras Tuding', 'Aras Kembang',
    'Laku Bintang', 'Laku Bulan', 'Laku Surya', 'Laku Air', 'Laku Bumi',
    'Laku Api', 'Laku Angin'];
const EKA_JALA_RSI = ['Bagna Mapasah', 'Bahu Putra', 'Bahu Astawa',
    'Buat Kingking', 'Buat Lara', 'Buat Merang', 'Buat Sebet', 'Buat Suka',
    'Dahat Kingking', 'Kameranan', 'Kamertaan', 'Kasobagian',
    'Kinasihan Amerta', 'Kinasihan Jana', 'Langgeng Kayohanaan', 'Luwih Bagia',
    'Manggih Bagia', 'Manggih Suka', 'Patining Amerta', 'Rahayu',
    'Sidha Kasobagian', 'Subagia', 'Suka Kapanggih', 'Suka Pinanggih',
    'Suka Rahayu', 'Tininggaling Suka', 'Werdhi Putra', 'Werdhi Sarwa Mule'];
const EJR_MAP = [23, 7, 17, 7, 23, 23, 17, 9, 7, 13, 26, 24, 23, 20, 13, 7, 13,
    25, 19, 6, 2, 14, 26, 17, 20, 25, 22, 0, 10, 6, 15, 23, 7, 17, 23, 17, 25, 5,
    23, 2, 2, 2, 12, 12, 5, 14, 12, 26, 26, 1, 23, 23, 15, 25, 15, 6, 9, 25, 18,
    25, 11, 15, 21, 25, 25, 12, 0, 17, 13, 0, 15, 23, 12, 7, 16, 25, 18, 24, 12,
    12, 6, 7, 6, 26, 7, 6, 12, 7, 25, 2, 12, 25, 25, 14, 15, 26, 7, 12, 20, 7, 6,
    25, 25, 6, 13, 25, 17, 13, 23, 6, 26, 20, 25, 25, 23, 7, 18, 18, 17, 7, 17,
    7, 5, 26, 17, 6, 9, 12, 12, 13, 25, 18, 18, 6, 2, 25, 25, 2, 25, 17, 20, 14,
    27, 23, 17, 8, 25, 17, 6, 17, 7, 3, 15, 18, 25, 2, 7, 13, 25, 20, 7, 15, 15,
    23, 7, 8, 24, 2, 12, 9, 24, 24, 17, 24, 20, 7, 12, 12, 14, 18, 25, 20, 5, 18,
    5, 20, 26, 12, 23, 18, 17, 17, 25, 15, 2, 24, 4, 2, 23, 25, 18, 25, 20, 14,
    4, 2, 25, 7, 25, 17];

// Sasih ids 0..11; >= 12 are leap names, each with a reference id.
export const SASIH = ['Kasa', 'Karo', 'Katiga', 'Kapat', 'Kalima', 'Kanem',
    'Kapitu', 'Kawolu', 'Kasanga', 'Kadasa', 'Destha', 'Sadha'];
const S = Object.fromEntries(SASIH.map((n, i) => [n.toUpperCase(), i]));

// ---------------------------------------------------------------- pivots

const PIVOTS = [
    // day, pawukonDay, sasihDay, ngunaRatriDay, saka, sasih, isNampih
    {day: dayNumber(1971, 0, 27), pawukonDay: 3, sasihDay: 0, ngunaRatriDay: 0,
        saka: 1892, sasih: S.KAPITU, nampih: false},
    {day: dayNumber(2000, 0, 18), pawukonDay: 86, sasihDay: 12, ngunaRatriDay: 0,
        saka: 1921, sasih: S.KAPITU, nampih: false},
];
const DAY_PAWUKON = 210;
const DAY_NGUNARATRI = 63;
const PANGALANTAKA_PAING = dayNumber(2000, 0, 6);
const SK_START = dayNumber(1993, 0, 24);
const SK_END = dayNumber(2003, 0, 3);

const bestPivot = n => (n < PANGALANTAKA_PAING ? PIVOTS[0] : PIVOTS[1]);

export function pawukonDayOf(n) {
    const p = bestPivot(n);
    return mod(p.pawukonDay + (n - p.day), DAY_PAWUKON);
}

function caturWara(pd) {
    if (pd < 71)
        return CATUR[pd % 4];
    if (pd > 72)
        return CATUR[(pd - 2) % 4];
    return 'Jaya';
}

function astaWara(pd) {
    if (pd < 71)
        return ASTA[pd % 8];
    if (pd > 72)
        return ASTA[(pd - 2) % 8];
    return 'Kala';
}

function sangaWara(pd) {
    return pd > 3 ? SANGA[(pd - 3) % 9] : 'Dangu';
}

function sasihInfo(p, n) {
    const dayDiff = n - p.day;
    const daySkip = Math.ceil(dayDiff / DAY_NGUNARATRI);
    const dayTotal = p.sasihDay + dayDiff + daySkip;
    const pivotOffset = (p.sasihDay === 0 && p.ngunaRatriDay === 0) ? 0 : 1;
    let totalSasih = Math.ceil(dayTotal / 30) - pivotOffset;
    let currentSasih = p.sasih;
    let currentSaka = p.saka - (currentSasih === S.KADASA ? 1 : 0);
    let nampihCount = p.nampih ? 1 : 0;
    let inSK = p.day >= SK_START && p.day < SK_END;

    while (totalSasih !== 0) {
        if (dayDiff >= 0) {
            if (nampihCount === 0 || nampihCount === 2) {
                nampihCount = 0;
                currentSasih = mod(currentSasih + 1, 12);
            }
            totalSasih--;
            if (currentSasih === S.KADASA && nampihCount === 0)
                currentSaka++;
            if (currentSasih === S.KAWOLU && currentSaka === 1914)
                inSK = true;
            else if (currentSasih === S.KAWOLU && currentSaka === 1924)
                inSK = false;
        } else {
            if (nampihCount === 0 || nampihCount === 2) {
                nampihCount = 0;
                currentSasih = mod(currentSasih - 1, 12);
            }
            totalSasih++;
            if (currentSasih === S.KASANGA && nampihCount === 0)
                currentSaka--;
            if (currentSasih === S.KAPITU && currentSaka === 1914)
                inSK = false;
            else if (currentSasih === S.KAPITU && currentSaka === 1924)
                inSK = true;
        }

        switch (currentSaka % 19) {
        case 0: case 6: case 11:
            if (currentSasih === S.DESTHA && !inSK && currentSaka !== 1925)
                nampihCount++;
            break;
        case 3: case 8: case 14: case 16:
            if (currentSasih === S.SADHA && !inSK)
                nampihCount++;
            break;
        case 2: case 10:
            if (currentSasih === S.DESTHA && inSK)
                nampihCount++;
            break;
        case 4:
            if (currentSasih === S.KATIGA && inSK)
                nampihCount++;
            break;
        case 7:
            if (currentSasih === S.KASA && inSK)
                nampihCount++;
            break;
        case 13:
            if (currentSasih === S.KADASA && inSK)
                nampihCount++;
            break;
        case 15:
            if (currentSasih === S.KARO && inSK)
                nampihCount++;
            break;
        case 18:
            if (currentSasih === S.SADHA && inSK)
                nampihCount++;
            break;
        default:
            break;
        }
    }

    let isNampih;
    if (dayTotal >= 0)
        isNampih = nampihCount === 2;
    else
        isNampih = nampihCount === 1;
    return {saka: currentSaka, sasihId: currentSasih, isNampih};
}

function sasihDay(p, n) {
    const dayDiff = n - p.day;
    const daySkip = Math.ceil(dayDiff / DAY_NGUNARATRI);
    const dayTotal = p.sasihDay + dayDiff + daySkip;
    let d = mod(dayTotal, 30);
    const isPangelong = d === 0 || d > 15;
    const isNgunaratri = mod(dayDiff, DAY_NGUNARATRI) === 0;
    d = mod(d, 15);
    if (d === 0)
        d = 15;
    return {day: d, isPangelong, isNgunaratri};
}

function sasihName(info) {
    const base = SASIH[info.sasihId];
    if (!info.isNampih)
        return base;
    const id = info.sasihId;
    if (id === S.DESTHA || id === S.SADHA)
        return `${info.saka < 1914 ? 'Mala' : 'Nampih'} ${base}`;
    if ([S.KATIGA, S.KASA, S.KADASA, S.KARO].includes(id))
        return `Nampih ${base}`;
    return base;
}

function sasihDayInfo(sd, sasihId, isNampih, saka) {
    const {day, isPangelong, isNgunaratri} = sd;
    if (isPangelong) {
        if (day === 15 || (day === 14 && isNgunaratri))
            return 'Tilem';
        if (day === 14 && sasihId === S.KAPITU && !isNampih && saka === 1921)
            return 'Tilem';
        return 'Pangelong';
    }
    if (day === 15 || (day === 14 && isNgunaratri))
        return 'Purnama';
    return 'Penanggal';
}

// ---------------------------------------------------------------- core

const cache = new Map();

/**
 * Compute the Balinese date for a day number (see dayNumber()).
 * Results are cached and frozen.
 */
export function baliDate(n) {
    let r = cache.get(n);
    if (r)
        return r;

    const p = bestPivot(n);
    const pd = mod(p.pawukonDay + (n - p.day), DAY_PAWUKON);
    const panca = PANCA[pd % 5];
    const sapta = SAPTA[pd % 7];
    const urip = panca.urip + sapta.urip;
    const wukuId = Math.floor(pd / 7);

    const si = sasihInfo(p, n);
    const sd = sasihDay(p, n);
    const info = sasihDayInfo(sd, si.sasihId, si.isNampih, si.saka);
    const days = sd.isNgunaratri ? [sd.day, sd.day === 15 ? 1 : sd.day + 1] : [sd.day];

    r = Object.freeze({
        day: n,
        pawukonDay: pd,
        wukuId,
        wuku: WUKU[wukuId],
        ekaWara: EKA[urip % 2],
        dwiWara: DWI[urip % 2],
        triWara: TRI[pd % 3],
        caturWara: caturWara(pd),
        pancaWara: panca.name,
        sadWara: SAD[pd % 6],
        saptaWara: sapta.name,
        saptaIndex: pd % 7,
        astaWara: astaWara(pd),
        sangaWara: sangaWara(pd),
        dasaWara: DASA[urip % 10],
        urip,
        ingkel: INGKEL[wukuId % 6],
        jejepan: JEJEPAN[pd % 6],
        lintang: LINTANG[pd % 35],
        pancaSuda: PANCASUDA[(sapta.kertaAji + panca.urip) % 7],
        rakam: RAKAM[(sapta.kupih + panca.kupih) % 6],
        ekaJalaRsi: EKA_JALA_RSI[EJR_MAP[pd]],
        watekAlit: WATEK_ALIT[urip % 4],
        watekMadya: WATEK_MADYA[urip % 5],
        pararasan: PARARASAN[urip % 10],
        saka: si.saka,
        sasihId: si.sasihId,
        isNampih: si.isNampih,
        sasih: sasihName(si),
        sasihDays: Object.freeze(days),
        isNgunaratri: sd.isNgunaratri,
        isPangelong: sd.isPangelong,
        sasihDayInfo: info, // Penanggal | Pangelong | Purnama | Tilem
    });

    if (cache.size > 4000)
        cache.clear();
    cache.set(n, r);
    return r;
}

// ---------------------------------------------------------------- rahinan

/** Major holy days get a highlight in the calendar grid. */
export const MAJOR = new Set(['Galungan', 'Kuningan', 'Nyepi', 'Saraswati',
    'Pagerwesi', 'Siwaratri']);

const WUKU_DAYS = {
    // wuku: {saptaIndex: name}
    Sinta: {0: 'Banyu Pinaruh', 1: 'Soma Ribek', 2: 'Sabuh Emas', 3: 'Pagerwesi'},
    Landep: {6: 'Tumpek Landep'},
    Wariga: {6: 'Tumpek Wariga (Uduh)'},
    Sungsang: {4: 'Sugihan Jawa', 5: 'Sugihan Bali'},
    Dungulan: {0: 'Penyekeban Galungan', 1: 'Penyajaan Galungan',
        2: 'Penampahan Galungan', 3: 'Galungan', 4: 'Umanis Galungan',
        6: 'Pemaridan Guru'},
    Kuningan: {0: 'Ulihan', 1: 'Pemacekan Agung', 5: 'Penampahan Kuningan',
        6: 'Kuningan'},
    Pahang: {3: 'Pegat Uwakan'},
    Uye: {6: 'Tumpek Kandang'},
    Wayang: {6: 'Tumpek Wayang'},
    Watugunung: {6: 'Saraswati'},
};

/** List of holy-day names for a day number. */
export function rahinan(n) {
    const d = baliDate(n);
    const out = [];

    if (d.triWara === 'Kajeng' && d.pancaWara === 'Kliwon')
        out.push('Kajeng Kliwon');
    if (d.saptaWara === 'Anggara' && d.pancaWara === 'Kliwon')
        out.push('Anggara Kasih');
    else if (d.saptaWara === 'Buda' && d.pancaWara === 'Wage')
        out.push('Buda Cemeng');

    const w = WUKU_DAYS[d.wuku];
    if (w && w[d.saptaIndex])
        out.push(w[d.saptaIndex]);
    // Watugunung Saniscara = Saraswati; Sinta Redite = Banyu Pinaruh (above).

    const next = baliDate(n + 1);
    const prev = baliDate(n - 1);
    const prev2 = baliDate(n - 2);
    if (next.sasihId === S.KAPITU && !next.isNampih && next.sasihDayInfo === 'Tilem')
        out.push('Siwaratri');
    else if (d.saka < next.saka)
        out.push('Tawur Agung Kasanga (Pangerupukan)');
    else if (prev.saka < d.saka)
        out.push('Nyepi');
    else if (prev2.saka < d.saka && prev.saka === d.saka)
        out.push('Ngembak Geni');

    if (d.sasihDayInfo === 'Purnama')
        out.push(`Purnama ${d.sasih}`);
    else if (d.sasihDayInfo === 'Tilem')
        out.push(`Tilem ${d.sasih}`);

    return out;
}

export function isMajor(name) {
    return MAJOR.has(name);
}

/** Next holy days (major + tumpek + purnama/tilem) on or after n. */
export function upcoming(n, count = 4, horizon = 220, filter = defaultUpcomingFilter) {
    const res = [];
    for (let i = 0; i <= horizon && res.length < count; i++) {
        const names = rahinan(n + i).filter(filter);
        if (names.length)
            res.push({day: n + i, names});
    }
    return res;
}

function defaultUpcomingFilter(name) {
    return MAJOR.has(name) || name.startsWith('Tumpek') ||
        name.startsWith('Purnama') || name.startsWith('Tilem') ||
        name.startsWith('Tawur') || name === 'Penampahan Galungan';
}

// ---------------------------------------------------------------- dewasa

const EJR_GOOD = new Set(['Bahu Putra', 'Bahu Astawa', 'Buat Suka', 'Kamertaan',
    'Kasobagian', 'Kinasihan Amerta', 'Kinasihan Jana', 'Langgeng Kayohanaan',
    'Luwih Bagia', 'Manggih Bagia', 'Manggih Suka', 'Rahayu', 'Sidha Kasobagian',
    'Subagia', 'Suka Kapanggih', 'Suka Pinanggih', 'Suka Rahayu', 'Werdhi Putra',
    'Werdhi Sarwa Mule']);
const PANCASUDA_GOOD = new Set(['Wisesa Segara', 'Tunggak Semi',
    'Satria Wibawa', 'Sumur Sinaba']);
const RAKAM_GOOD = new Set(['Demang Kandhuruwan', 'Sanggar Waringin',
    'Mantri Sinaroja', 'Macan Katawan']);

/**
 * Simple dewasa (auspiciousness) indicator from Eka Jala Rsi, Pancasuda and
 * Rakam. This is a guide only; formal dewasa ayu also weighs sasih,
 * penanggal/pangelong and the purpose of the ceremony.
 */
export function dewasa(n) {
    const d = baliDate(n);
    const factors = [
        {label: 'Eka Jala Rsi', value: d.ekaJalaRsi, good: EJR_GOOD.has(d.ekaJalaRsi)},
        {label: 'Pancasuda', value: d.pancaSuda, good: PANCASUDA_GOOD.has(d.pancaSuda)},
        {label: 'Rakam', value: d.rakam, good: RAKAM_GOOD.has(d.rakam)},
    ];
    const score = factors.filter(f => f.good).length;
    const level = score === 3 ? 'Baik' : score === 2 ? 'Cukup baik' : score === 1 ? 'Kurang baik' : 'Tidak baik';
    return {
        score,
        level,
        factors,
        ingkel: d.ingkel,
        ingkelHint: INGKEL_HINT[d.ingkel],
    };
}

// ---------------------------------------------------------------- otonan

/** Days from n until the next otonan for a birth day number (0 = today). */
export function daysToOtonan(n, birthDay) {
    return mod(pawukonDayOf(birthDay) - pawukonDayOf(n), DAY_PAWUKON);
}

// ---------------------------------------------------------------- format

export function sasihDayLabel(d) {
    const kind = d.isPangelong ? 'Pangelong' : 'Penanggal';
    const num = d.sasihDays.join('/');
    if (d.sasihDayInfo === 'Purnama' || d.sasihDayInfo === 'Tilem')
        return `${d.sasihDayInfo} (${kind} ${num})`;
    return `${kind} ${num}`;
}

export function shortLabel(d) {
    return `${d.saptaWara} ${d.pancaWara} ${d.wuku}`;
}
