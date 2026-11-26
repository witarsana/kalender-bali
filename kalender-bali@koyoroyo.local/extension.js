// SPDX-License-Identifier: Apache-2.0
// Kalender Bali — adds Balinese calendar (Pawukon, Saka/Sasih, rahinan,
// dewasa, otonan) to the GNOME Shell date menu.

import GObject from 'gi://GObject';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import Pango from 'gi://Pango';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import * as B from './lib/balidate.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep',
    'Okt', 'Nov', 'Des'];
const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function fmtDay(n) {
    const d = B.dateOfDayNumber(n);
    return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

function wrapLabel(text, styleClass) {
    const label = new St.Label({text, style_class: styleClass, x_expand: true});
    label.clutter_text.line_wrap = true;
    label.clutter_text.line_wrap_mode = Pango.WrapMode.WORD_CHAR;
    label.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;
    return label;
}

/** Parse "Nama|YYYY-MM-DD" entries from settings. */
export function parseOtonan(list) {
    const out = [];
    for (const entry of list) {
        const [name, iso] = entry.split('|');
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
        if (!name || !m)
            continue;
        out.push({name, day: B.dayNumber(+m[1], +m[2] - 1, +m[3])});
    }
    return out;
}

const BaliSection = GObject.registerClass(
class BaliSection extends St.BoxLayout {
    _init(ext) {
        super._init({
            style_class: 'events-button bali-section',
            orientation: Clutter.Orientation.VERTICAL,
            x_expand: true,
        });
        this._ext = ext;

        // Header: [title + chevron] toggles expand, [gear] opens prefs.
        const header = new St.BoxLayout({style_class: 'bali-header', x_expand: true});
        this.add_child(header);

        this._toggle = new St.Button({
            style_class: 'bali-toggle',
            can_focus: true,
            x_expand: true,
            child: new St.BoxLayout({x_expand: true}),
        });
        this._title = new St.Label({
            style_class: 'events-title',
            text: 'Kalender Bali',
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._chevron = new St.Icon({
            style_class: 'bali-chevron',
            icon_size: 16,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._toggle.child.add_child(this._title);
        this._toggle.child.add_child(this._chevron);
        this._toggle.label_actor = this._title;
        this._toggle.connect('clicked', () => {
            const s = this._ext.getSettings();
            s.set_boolean('expanded', !s.get_boolean('expanded'));
        });
        header.add_child(this._toggle);

        const gear = new St.Button({
            style_class: 'bali-gear',
            can_focus: true,
            accessible_name: 'Pengaturan Kalender Bali',
            child: new St.Icon({icon_name: 'emblem-system-symbolic', icon_size: 14}),
        });
        gear.connect('clicked', () => {
            Main.panel.closeCalendar();
            this._ext.openPreferences();
        });
        header.add_child(gear);

        this._content = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'bali-content',
            x_expand: true,
        });
        this.add_child(this._content);

        this._day = B.dayNumberOfDate(new Date());
    }

    setDay(n) {
        this._day = n;
        this.refresh();
    }

    refresh() {
        const settings = this._ext.getSettings();
        const n = this._day;
        const d = B.baliDate(n);
        const box = this._content;
        box.destroy_all_children();
        const expanded = settings.get_boolean('expanded');
        this._chevron.icon_name = expanded ? 'pan-up-symbolic' : 'pan-down-symbolic';
        this._toggle.accessible_name = expanded ? 'Ringkas Kalender Bali' : 'Perluas Kalender Bali';

        box.add_child(wrapLabel(`${d.saptaWara} ${d.pancaWara}, Wuku ${d.wuku}`, 'bali-main'));
        box.add_child(wrapLabel(
            `Sasih ${d.sasih} · ${B.sasihDayLabel(d)} · Saka ${d.saka}`, 'bali-sub'));

        const rah = B.rahinan(n);
        if (rah.length) {
            box.add_child(wrapLabel(rah.join(' · '),
                rah.some(B.isMajor) ? 'bali-rahinan bali-rahinan-major' : 'bali-rahinan'));
        }

        // Otonan on the selected day is shown even when collapsed.
        const people = parseOtonan(settings.get_strv('otonan'));
        const today = people.filter(p => p.day !== n && B.daysToOtonan(n, p.day) === 0);
        if (today.length)
            box.add_child(wrapLabel(`Otonan: ${today.map(p => p.name).join(', ')}`, 'bali-rahinan bali-otonan'));

        if (!expanded)
            return;

        if (people.length) {
            const next = people
                .map(p => ({...p, inDays: B.daysToOtonan(n + 1, p.day) + 1}))
                .sort((a, b) => a.inDays - b.inDays)
                .slice(0, 2)
                .map(p => `${p.name} ${fmtDay(n + p.inDays)} (${p.inDays} hr)`);
            box.add_child(wrapLabel(`Otonan berikut: ${next.join(' · ')}`, 'bali-dim'));
        }

        if (settings.get_boolean('show-details')) {
            box.add_child(wrapLabel([
                d.ekaWara || '-', d.dwiWara, d.triWara, d.caturWara, d.pancaWara,
                d.sadWara, d.saptaWara, d.astaWara, d.sangaWara, d.dasaWara,
            ].join(' · '), 'bali-dim'));

            const dw = B.dewasa(n);
            box.add_child(wrapLabel(`Dewasa: ${dw.level} (${dw.score}/3)`,
                `bali-dewasa bali-dewasa-${dw.score}`));
            box.add_child(wrapLabel(
                dw.factors.map(f => `${f.good ? '+' : '−'} ${f.value}`).join(' · '), 'bali-dim'));
            box.add_child(wrapLabel(
                `Ingkel ${dw.ingkel} (hindari: ${dw.ingkelHint}) · Lintang ${d.lintang}`, 'bali-dim'));
        }

        if (settings.get_boolean('show-upcoming')) {
            const up = B.upcoming(n + 1, 3);
            if (up.length) {
                box.add_child(wrapLabel('Rahinan berikut', 'bali-subtitle'));
                for (const u of up)
                    box.add_child(wrapLabel(`${fmtDay(u.day)} — ${u.names.join(', ')}`, 'bali-dim'));
            }
        }
    }

});

export default class KalenderBaliExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        const dateMenu = Main.panel.statusArea.dateMenu;
        this._dateMenu = dateMenu;
        const cal = dateMenu._calendar;

        // Detail section, on top of the events/clocks/weather column.
        this._section = new BaliSection(this);
        const displaysBox = dateMenu._eventsItem.get_parent();
        displaysBox.insert_child_at_index(this._section, 0);

        this._calSignal = cal.connect('selected-date-changed', (_c, dt) => {
            this._section.setDay(B.dayNumber(dt.get_year(), dt.get_month() - 1, dt.get_day_of_month()));
        });
        const sel = cal._selectedDate ?? new Date();
        this._section.setDay(B.dayNumberOfDate(sel));

        // Mark holy days in the month grid.
        this._cal = cal;
        const origRebuild = cal._rebuildCalendar;
        this._origRebuild = origRebuild;
        const settings = this._settings;
        cal._rebuildCalendar = function (...args) {
            origRebuild.apply(this, args);
            if (!settings.get_boolean('mark-calendar'))
                return;
            for (const button of this._buttons ?? []) {
                const n = B.dayNumberOfDate(button._date);
                const names = B.rahinan(n);
                if (names.some(B.isMajor))
                    button.add_style_class_name('bali-day-major');
                const info = B.baliDate(n).sasihDayInfo;
                if (info === 'Purnama')
                    button.add_style_class_name('bali-day-purnama');
                else if (info === 'Tilem')
                    button.add_style_class_name('bali-day-tilem');
                if (names.includes('Kajeng Kliwon'))
                    button.add_style_class_name('bali-day-kajeng');
            }
        };
        this._rebuildGrid();

        // Optional label next to the clock.
        this._panelLabel = new St.Label({
            style_class: 'bali-panel-label',
            y_align: Clutter.ActorAlign.CENTER,
        });
        const clock = dateMenu._clockDisplay;
        clock.get_parent().insert_child_above(this._panelLabel, clock);
        this._clockSignal = dateMenu._clock.connect('notify::clock', () => this._updatePanel());
        this._lastPanelDay = null;

        this._settingsSignal = this._settings.connect('changed', (_s, key) => {
            this._section.refresh();
            if (key === 'expanded')
                return;
            this._lastPanelDay = null;
            this._updatePanel();
            this._rebuildGrid();
        });
        this._updatePanel();
    }

    _rebuildGrid() {
        if (!this._cal)
            return;
        this._cal._rebuildCalendar();
        this._cal._update();
    }

    _updatePanel() {
        const show = this._settings.get_boolean('show-panel-label');
        this._panelLabel.visible = show;
        if (!show)
            return;
        const n = B.dayNumberOfDate(new Date());
        if (n === this._lastPanelDay)
            return;
        this._lastPanelDay = n;
        const d = B.baliDate(n);
        let text = B.shortLabel(d);
        if (this._settings.get_boolean('panel-show-rahinan')) {
            const rah = B.rahinan(n).filter(r => B.isMajor(r) || r === 'Kajeng Kliwon' ||
                r.startsWith('Purnama') || r.startsWith('Tilem') || r.startsWith('Tumpek'));
            if (rah.length)
                text = rah[0].replace(/ \(.*\)$/, '');
        }
        this._panelLabel.text = text;
    }

    disable() {
        if (this._settingsSignal)
            this._settings.disconnect(this._settingsSignal);
        if (this._clockSignal)
            this._dateMenu._clock.disconnect(this._clockSignal);
        if (this._calSignal)
            this._cal.disconnect(this._calSignal);

        if (this._cal && this._origRebuild) {
            // Drop the instance override so the prototype method is used again.
            delete this._cal._rebuildCalendar;
            if (this._cal._rebuildCalendar !== this._origRebuild)
                this._cal._rebuildCalendar = this._origRebuild;
            this._cal._rebuildCalendar();
            this._cal._update();
        }

        this._panelLabel?.destroy();
        this._section?.destroy();

        this._settingsSignal = this._clockSignal = this._calSignal = null;
        this._panelLabel = this._section = null;
        this._cal = this._origRebuild = this._dateMenu = null;
        this._settings = null;
    }
}
