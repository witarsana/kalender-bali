// SPDX-License-Identifier: Apache-2.0
import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';
import Gio from 'gi://Gio';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import * as B from './lib/balidate.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep',
    'Okt', 'Nov', 'Des'];

function fmt(n) {
    const d = B.dateOfDayNumber(n);
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function parseIso(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
    if (!m)
        return null;
    const y = +m[1], mo = +m[2] - 1, d = +m[3];
    const dt = new Date(y, mo, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== d)
        return null;
    return B.dayNumber(y, mo, d);
}

export default class KalenderBaliPrefs extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        window._settings = settings;

        const page = new Adw.PreferencesPage({
            title: 'Kalender Bali',
            icon_name: 'x-office-calendar-symbolic',
        });
        window.add(page);

        // --- display
        const view = new Adw.PreferencesGroup({title: 'Tampilan'});
        page.add(view);
        const toggles = [
            ['show-panel-label', 'Tanggal Bali di samping jam', 'Contoh: Wraspati Paing Kulantir'],
            ['panel-show-rahinan', 'Nama rahinan di panel', 'Ganti teks panel saat ada rahinan (Galungan, Purnama, Kajeng Kliwon, ...)'],
            ['mark-calendar', 'Tandai kalender bulanan', 'Merah = rahinan besar, cincin kuning = purnama, abu = tilem'],
            ['show-details', 'Wewaran lengkap & dewasa', 'Eka–dasa wara, Eka Jala Rsi, Pancasuda, Rakam, Ingkel'],
            ['show-upcoming', 'Rahinan berikut', 'Tiga rahinan terdekat setelah tanggal terpilih'],
        ];
        for (const [key, title, subtitle] of toggles) {
            const row = new Adw.SwitchRow({title, subtitle});
            settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);
            view.add(row);
        }

        // --- otonan
        const oto = new Adw.PreferencesGroup({
            title: 'Otonan',
            description: 'Pengingat otonan (setiap 210 hari) berdasarkan tanggal lahir.',
        });
        page.add(oto);

        const nameRow = new Adw.EntryRow({title: 'Nama'});
        const dateRow = new Adw.EntryRow({title: 'Tanggal lahir (YYYY-MM-DD)'});
        const addButton = new Gtk.Button({
            label: 'Tambah',
            valign: Gtk.Align.CENTER,
            css_classes: ['suggested-action'],
        });
        dateRow.add_suffix(addButton);
        oto.add(nameRow);
        oto.add(dateRow);

        const listGroup = new Adw.PreferencesGroup();
        page.add(listGroup);
        let rows = [];

        const rebuild = () => {
            for (const r of rows)
                listGroup.remove(r);
            rows = [];
            const today = B.dayNumberOfDate(new Date());
            settings.get_strv('otonan').forEach((entry, idx) => {
                const [name, iso] = entry.split('|');
                const day = parseIso(iso ?? '');
                if (day === null)
                    return;
                const b = B.baliDate(day);
                const inDays = B.daysToOtonan(today, day);
                const row = new Adw.ActionRow({
                    title: name,
                    subtitle: `Lahir ${fmt(day)} · ${B.shortLabel(b)} · ` +
                        (inDays === 0 ? 'otonan hari ini' : `otonan ${fmt(today + inDays)} (${inDays} hari lagi)`),
                });
                const del = new Gtk.Button({
                    icon_name: 'user-trash-symbolic',
                    valign: Gtk.Align.CENTER,
                    css_classes: ['flat'],
                    tooltip_text: 'Hapus',
                });
                del.connect('clicked', () => {
                    const list = settings.get_strv('otonan');
                    list.splice(idx, 1);
                    settings.set_strv('otonan', list);
                });
                row.add_suffix(del);
                listGroup.add(row);
                rows.push(row);
            });
        };

        addButton.connect('clicked', () => {
            const name = nameRow.text.trim().replace(/\|/g, '/');
            const day = parseIso(dateRow.text);
            if (!name || day === null) {
                window.add_toast(new Adw.Toast({title: 'Isi nama dan tanggal (YYYY-MM-DD) yang valid'}));
                return;
            }
            const list = settings.get_strv('otonan');
            list.push(`${name}|${dateRow.text.trim()}`);
            settings.set_strv('otonan', list);
            nameRow.text = '';
            dateRow.text = '';
        });

        settings.connect('changed::otonan', rebuild);
        rebuild();

        // --- about
        const about = new Adw.PreferencesGroup({
            title: 'Tentang',
            description: 'Perhitungan Pawukon dan Sasih/Saka (pangalantaka, nampih sasih) ' +
                'di-port dari balinese-date-js-lib © Ida Bagus Putu Peradnya Dinata, Apache-2.0. ' +
                'Indikator dewasa hanya panduan umum; untuk upacara, tetap konsultasikan dengan sulinggih/pemangku.',
        });
        page.add(about);
    }
}
