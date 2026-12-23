/**
 * A small dashboard card that shows the rain so far as a drop filling up, with the total and, when a rate sensor is
 * given, how hard it is raining now. Under it, as the options ask, come the rain of recent days and two small charts:
 * the rain day by day, and the rain rate over the last hours.
 *
 * The configuration decides what the card shows and how high it is, never the room it happens to get. It has three
 * layouts to choose from, and its height in a sections view's rows follows from the layout and the parts turned on
 * (size.ts). The charts take the room the other parts leave, and a text that doesn't fit is cut short.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { GestureDetector, isTappable } from "./actions";
import type { Gesture } from "./actions";
import "./chart";
import type { ChartItem } from "./chart";
import { CARD_VERSION } from "./const";
import { DROP_HEIGHT, DROP_WIDTH, drop, scaleMarks } from "./drop";
import "./editor";
import { dateFormat, numberFormat } from "./format";
import { NO_VALUE, fillOf, findRainSensor, formatReading, isInches, maxLevelOf, unitOf, valueOf } from "./gauge";
import type { HassEntity, HomeAssistant } from "./hass";
import {
    HOUR,
    LOOKBACK_DAYS,
    MAX_RATE_CHART_HOURS,
    WEEK_DAYS,
    dayFormatter,
    fetchDays,
    fetchRate,
    isCounter,
    sumOf,
    withNewer,
} from "./history";
import type { DayAmount, Point } from "./history";
import { barsOf, intensityOf, rateFloor } from "./intensity";
import type { Intensity } from "./intensity";
import { browserLanguage, translate } from "./localize/localize";
import { idsInfo, lookHeader, lookMessage, problem } from "./look";
import { heightOf, rowsOf } from "./size";
import type { ChartSize, Layout, Parts } from "./size";
import { checkOptions, layoutOf, option } from "./types";
import type { CompactRainGaugeCardConfig } from "./types";

console.info(
    `%c  COMPACT-RAIN-GAUGE-CARD \n%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "compact-rain-gauge-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/compact-rain-gauge-card",
    preview: true,
});

/** How often the recorder is asked again. Hourly statistics change once an hour. */
const REFRESH_INTERVAL = 15 * 60_000;
const DAY_RECHECK = 60_000;
/** Each layout's least, default and greatest width in a sections view's columns. */
const COLUMNS: Record<Layout, [number, number, number]> = { normal: [9, 12, 12], compact: [6, 6, 9], upright: [4, 4, 5] };

let instances = 0;

@customElement("compact-rain-gauge-card")
export class CompactRainGaugeCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: CompactRainGaugeCardConfig;
    /** The rain of recent days, from the recorder. Today's is replaced with the sensor's own state. */
    @state() private days?: DayAmount[];
    /** The rate sensor's readings for the rate chart. */
    @state() private rates?: Point[];

    /** Each card clips its own drop, so two cards on one page never share the clip. */
    private readonly clipId = `compact-rain-gauge-${++instances}`;
    /** One for each sensor the card's parts open. */
    private readonly gestures = new Map<string, GestureDetector>();
    private timer?: ReturnType<typeof setInterval>;
    /** When the recorder was last asked, or 0 when it is to be asked again at the next update. */
    private fetchedAt = 0;
    private fetching = false;

    public static getConfigElement(): HTMLElement {
        return document.createElement("compact-rain-gauge-card-editor");
    }

    /** Offers a precipitation sensor that is there when the card is added from the picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        const entity = findRainSensor(hass);
        return entity ? { entity } : {};
    }

    public setConfig(config: CompactRainGaugeCardConfig): void {
        // No entity is the picker's stub when there is no rain sensor yet, and the card says so.
        if (!config || (config.entity != null && typeof config.entity !== "string")) {
            throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
        }
        checkOptions(config);
        this.config = { ...config, entity: config.entity ?? "" };
        this.days = undefined;
        this.rates = undefined;
        this.fetchedAt = 0;
    }

    public getCardSize(): number {
        return this.rows();
    }

    /**
     * The rows are the card's only height, so a sections view can't set them by hand, and each layout has the widths
     * its texts were fitted to.
     */
    public getGridOptions(): Record<string, number> {
        const [least, columns, most] = COLUMNS[this.config ? layoutOf(this.config) : "normal"];
        const rows = this.rows();
        return { columns, rows, min_columns: least, max_columns: most, min_rows: rows, max_rows: rows };
    }

    /**
     * A card taken off the page and put back, as a masonry view does when it moves cards between columns, isn't
     * rendered again by itself: the update asks the recorder if the days are old.
     */
    public connectedCallback(): void {
        super.connectedCallback();
        // Asked once a minute, so a new day is read when it starts, also when the sensor stays the same.
        this.timer = setInterval(() => {
            if (this.isStale()) {
                void this.refresh();
            }
        }, DAY_RECHECK);
        this.requestUpdate();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        clearInterval(this.timer);
        this.gestures.forEach((gestures) => gestures.dispose());
        this.gestures.clear();
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (!this.config || changed.size > 1 || !changed.has("hass")) {
            return true;
        }
        const previous = changed.get("hass") as HomeAssistant | undefined;
        if (!previous || previous.locale !== this.hass?.locale || previous.language !== this.hass?.language) {
            return true;
        }
        return [this.config.entity, this.config.hourly_rate_entity].some(
            (id) => id !== undefined && previous.states[id] !== this.hass?.states[id],
        );
    }

    /** Adds the rate's new readings as they come, so a shower between two reads of the history isn't left out of the chart. */
    protected willUpdate(): void {
        const entity = this.hass?.states[this.config?.hourly_rate_entity ?? ""];
        const value = valueOf(entity);
        if (this.rates && entity && value !== null) {
            this.rates = withNewer(this.rates, [{ time: Date.parse(entity.last_changed), value }]);
        }
    }

    protected updated(): void {
        if (this.isStale()) {
            void this.refresh();
        }
    }

    /**
     * Whether the recorder is to be asked again: never asked, asked too long ago, or the day has changed since. The
     * day is checked at most once a minute, as a failed read keeps yesterday's days, and every render would ask again.
     */
    private isStale(): boolean {
        const since = Date.now() - this.fetchedAt;
        if (this.fetchedAt === 0 || since >= REFRESH_INTERVAL) {
            return true;
        }
        const last = this.days?.[this.days.length - 1];
        return since >= DAY_RECHECK && last !== undefined && last.day !== this.today();
    }

    private today(): string {
        return dayFormatter(this.hass?.config?.time_zone)(Date.now());
    }

    /** Asks the recorder for what the options need, and nothing when they need nothing. */
    private async refresh(): Promise<void> {
        const hass = this.hass;
        const config = this.config;
        const entity = config ? hass?.states[config.entity] : undefined;
        if (!hass?.callWS || !config || !entity || this.fetching) {
            return;
        }
        this.fetching = true;
        this.fetchedAt = Date.now();
        const now = Date.now();
        const rateId = config.hourly_rate_entity;
        const wantsRates = !!rateId && option(config, "show_rate_chart");
        const count = this.daysNeeded();
        // A failed read keeps what is already shown until the next one, rather than blanking it for 15 minutes.
        const orShown = <T>(promise: Promise<T>, shown: T | undefined) =>
            promise.catch((error: unknown) => {
                console.warn("compact-rain-gauge-card: could not read the recorder", error);
                return shown;
            });
        try {
            const [days, rates] = await Promise.all([
                count > 0 ? orShown(fetchDays(hass, entity, count, now), this.days) : undefined,
                wantsRates ? orShown(fetchRate(hass, rateId, this.rateHours(), now), this.rates) : undefined,
            ]);
            if (config === this.config) {
                this.days = days;
                this.rates = rates && withNewer(rates, this.rates ?? []);
            }
        } finally {
            this.fetching = false;
        }
        // The configuration changed while the recorder was being asked, so its answer was for the old one.
        if (config !== this.config) {
            void this.refresh();
        }
    }

    /** How many days of rain the options need. */
    private daysNeeded(): number {
        const config = this.config;
        if (!config) {
            return 0;
        }
        const needs = [option(config, "show_daily_chart") ? this.chartDays() : 0, option(config, "show_totals") ? LOOKBACK_DAYS : 0];
        return Math.max(...needs);
    }

    private chartDays(): number {
        return this.config ? Math.min(Math.max(option(this.config, "daily_chart_days"), 2), 60) : 0;
    }

    private rateHours(): number {
        return this.config ? Math.min(Math.max(option(this.config, "rate_chart_hours"), 1), MAX_RATE_CHART_HOURS) : 0;
    }

    /** A chart's height as the options give it, or nothing when the chart isn't shown. The rate chart needs its sensor. */
    private chartSize(chart: "daily" | "rate"): ChartSize | undefined {
        const config = this.config;
        if (!config || !option(config, `show_${chart}_chart`) || (chart === "rate" && !config.hourly_rate_entity)) {
            return undefined;
        }
        return { rows: option(config, `${chart}_chart_rows`), pixels: config[`${chart}_chart_height`] };
    }

    /** The header's title, the card's own when the option is left out. A blank title is no title. */
    private headerTitle(): string {
        // In YAML a title may be a bare number.
        return this.config?.title ? String(this.config.title).trim() : this.text("common.total");
    }

    private parts(): Parts {
        const config = this.config;
        return {
            layout: config ? layoutOf(config) : "normal",
            header: !!config && option(config, "show_header") && (this.headerTitle() !== "" || !!config.icon),
            totals: !!config && option(config, "show_totals"),
            charts: [this.chartSize("daily"), this.chartSize("rate")].filter((size): size is ChartSize => size !== undefined),
        };
    }

    private rows(): number {
        return rowsOf(this.parts());
    }

    /** The days from the recorder, with today's rain from the sensor's state where that is what it measures. */
    private liveDays(entity: HassEntity): DayAmount[] | undefined {
        if (!this.days || this.days.length === 0 || isCounter(entity)) {
            return this.days;
        }
        // Just after midnight, until the recorder is asked again, the last day on record is yesterday.
        const today = valueOf(entity);
        if (today === null || this.days[this.days.length - 1].day !== this.today()) {
            return this.days;
        }
        return [...this.days.slice(0, -1), { ...this.days[this.days.length - 1], amount: today }];
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const config = this.config;
        const entity = config.entity ? this.hass.states[config.entity] : undefined;
        if (!entity) {
            return this.withoutSensor(config.entity);
        }

        const language = this.language();
        const unit = unitOf(entity, config);
        const days = this.liveDays(entity);
        const { layout, header, charts } = this.parts();
        const rateId = config.hourly_rate_entity;
        const rateEntity = rateId ? this.hass.states[rateId] : undefined;
        const rateUnit = unitOf(rateEntity, config);
        // Without a chart that grows, the parts are centred in the card and the gaps between them take up the slack.
        const loose = charts.every((chart) => chart.pixels !== undefined);
        const parts = [
            header ? this.header() : nothing,
            this.gauge(entity, unit, rateEntity, rateUnit, language),
            this.totals(days, unit, language),
            this.dailyChart(days, unit, language),
            this.rateChart(rateUnit, language),
        ].filter((part) => part !== nothing);

        return html`
            <ha-card style=${[this.colours(), this.ownHeight()].filter(Boolean).join("; ")}>
                <div class="content ${layout} ${loose ? "loose" : ""}">
                    <i class="edge"></i>
                    ${parts.map((part, index) => (index === 0 ? part : html`<i class="gap"></i>${part}`))}
                    <i class="edge"></i>
                </div>
            </ha-card>
        `;
    }

    /** The card without its rain sensor, as high as it would be with one: the header, and what is wrong under it. */
    private withoutSensor(id: string): TemplateResult {
        const { layout, header } = this.parts();
        // In the one row that the compact layout's drop takes, the icon doesn't fit above the text.
        const beside = this.rows() - (header ? 1 : 0) === 1;
        return html`<ha-card style="height: ${heightOf(this.rows())}px">
            <div class="content ${layout}">
                ${header ? html`${this.header()}<i class="gap"></i>` : nothing}
                ${
                    id
                        ? problem("missing", this.text("common.missing"), { ids: [id], beside })
                        : problem("setup", this.text("common.choose_sensor"), { beside })
                }
            </div>
        </ha-card>`;
    }

    private header(): TemplateResult {
        const icon = this.config?.icon;
        const title = this.headerTitle();
        return html`<div class="look-header">
            ${icon ? html`<span class="look-disc"><ha-icon .icon=${icon}></ha-icon></span>` : nothing}
            ${title ? html`<span class="look-title" title=${title}>${title}</span>` : nothing}
        </div>`;
    }

    /**
     * The drop and the figures beside or under it. The drop and the total open the rain sensor, and the rate its own,
     * but in the compact layout, whose lines are too low to be touched apart, all of it opens the rain sensor.
     */
    private gauge(
        entity: HassEntity,
        unit: string,
        rateEntity: HassEntity | undefined,
        rateUnit: string,
        language: string,
    ): TemplateResult | typeof nothing {
        const { hass, config } = this;
        if (!hass || !config) {
            return nothing;
        }
        const layout = layoutOf(config);
        const maxLevel = maxLevelOf(config, unit);
        const raining = (valueOf(rateEntity) ?? 0) > 0;
        const label = this.text("common.total");
        const total = formatReading(hass, entity, unit, language);
        const picture = html`<svg viewBox="0 0 ${DROP_WIDTH} ${DROP_HEIGHT}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            ${drop({
                fill: fillOf(valueOf(entity), maxLevel),
                clipId: this.clipId,
                raining: raining && option(config, "animate_rain"),
                marks: option(config, "show_scale") ? scaleMarks(maxLevel) : [],
            })}
        </svg>`;
        const totalFigure = html`${layout === "normal" ? html`<span class="label" title=${label}>${label}</span>` : nothing}
            <span class="value" title=${total}>${total}</span>`;

        const rateId = config.hourly_rate_entity;
        const rateLabel = this.text("common.rate");
        const missing = rateId && !rateEntity ? rateId : undefined;
        const rate = missing ? this.text("common.missing") : rateId ? formatReading(hass, rateEntity, rateUnit, language, true) : "";
        const intensity = intensityOf(valueOf(rateEntity), rateUnit);
        const intensityText = this.text(`intensity.${intensity}`);
        const showIntensity = valueOf(rateEntity) !== null && option(config, "show_intensity");
        const rateName = [`${rateLabel} ${rate}`, showIntensity ? intensityText : ""].filter(Boolean).join(", ");
        const rateFigure = html`${layout === "normal" ? html`<span class="label" title=${rateLabel}>${rateLabel}</span>` : nothing}
        ${
            missing
                ? this.missingSensor(rate, missing)
                : html`<span class="value" title=${rate}
                      >${rate}${showIntensity ? this.intensity(intensity, intensityText) : nothing}</span
                  >`
        }`;

        if (layout === "compact") {
            const name = [`${label} ${total}`, rateId ? rateName : ""].filter(Boolean).join(", ");
            return this.opener(
                config.entity,
                "gauge",
                name,
                html`<div class="drop">${picture}</div>
                    <div class="figures">
                        <div class="total">${totalFigure}</div>
                        ${rateId ? html`<div class="rate">${rateFigure}</div>` : nothing}
                    </div>`,
            );
        }
        return html`<div class="gauge">
            ${this.opener(config.entity, "drop", "", picture)}
            <div class="figures">
                ${this.opener(config.entity, "total", `${label} ${total}`, totalFigure)}
                ${rateId ? this.opener(rateId, "rate", rateName, rateFigure) : nothing}
            </div>
        </div>`;
    }

    /** In place of a figure whose sensor doesn't exist. Its button is the ID's alone, though the part around it opens a sensor. */
    private missingSensor(text: string, id: string): TemplateResult {
        const keep = (event: Event) => event.stopPropagation();
        return html`<span class="gone"
            ><span class="gone-text" title=${text}>${text}</span><span @pointerdown=${keep} @keydown=${keep}>${idsInfo([id])}</span></span
        >`;
    }

    /**
     * A part of the card that opens a sensor, with the card's actions. One with no name repeats what another part
     * does, so a keyboard and a screen reader pass it by.
     */
    private opener(entity: string, name: string, label: string, content: TemplateResult): TemplateResult {
        if (!this.config || !this.hass?.states[entity] || !isTappable(this.config)) {
            return html`<div class=${name}>${content}</div>`;
        }
        const gestures = this.gesturesFor(entity);
        return html`<div
            class="${name} opens"
            role=${label ? "button" : nothing}
            tabindex=${label ? "0" : nothing}
            aria-label=${label || nothing}
            @pointerdown=${(event: PointerEvent) => gestures.pointerDown(event)}
            @pointerup=${() => gestures.pointerUp()}
            @pointercancel=${() => gestures.pointerUp()}
            @pointerleave=${() => gestures.pointerUp()}
            @click=${() => gestures.click()}
            @keydown=${(event: KeyboardEvent) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    gestures.click();
                }
            }}
        >
            ${content}
        </div>`;
    }

    private gesturesFor(entity: string): GestureDetector {
        let gestures = this.gestures.get(entity);
        if (!gestures) {
            gestures = new GestureDetector(
                () => this.config,
                (gesture) => this.act(entity, gesture),
            );
            this.gestures.set(entity, gestures);
        }
        return gestures;
    }

    /** Three bars of rising height, as many filled as it rains hard. */
    private intensity(level: Intensity, text: string): TemplateResult {
        const filled = barsOf(level);
        return html`<span class="intensity" title=${text} role="img" aria-label=${text}
            >${[1, 2, 3].map((bar) => html`<i class=${bar <= filled ? "on" : ""}></i>`)}</span
        >`;
    }

    /** The rain of yesterday, and of the last 7 and 30 days. Dashes until the days are in. */
    private totals(days: DayAmount[] | undefined, unit: string, language: string): TemplateResult | typeof nothing {
        const config = this.config;
        if (!config || !option(config, "show_totals")) {
            return nothing;
        }
        const wanted: Array<[string, number | null]> = [
            ["yesterday", days && days.length >= 2 ? days[days.length - 2].amount : null],
            ["week", days ? sumOf(days, WEEK_DAYS) : null],
            ["month", days ? sumOf(days, LOOKBACK_DAYS) : null],
        ];
        // The small layouts have no room for the long names, nor for the unit, which the total above them has.
        const short = layoutOf(config) !== "normal";
        const said = wanted.map(([name, amount]) => `${this.text(`common.${name}`)} ${amountText(amount, unit, language)}`);
        return this.opener(
            config.entity,
            "totals",
            said.join(", "),
            html`${wanted.map(
                ([name, amount], index) =>
                    html`<span class="past" title=${said[index]}
                        ><span class="name">${this.text(`common.${name}${short ? "_short" : ""}`)}</span
                        ><b>${short ? bareAmount(amount, unit, language) : amountText(amount, unit, language)}</b></span
                    >`,
            )}`,
        );
    }

    private dailyChart(days: DayAmount[] | undefined, unit: string, language: string): TemplateResult | typeof nothing {
        const config = this.config;
        const size = this.chartSize("daily");
        if (!config || !size) {
            return nothing;
        }
        const layout = layoutOf(config);
        const count = this.chartDays();
        const date = dateFormat(language, {
            weekday: "short",
            day: "numeric",
            month: "numeric",
            timeZone: this.hass?.config?.time_zone,
        });
        const items: ChartItem[] = (days ?? []).slice(-count).map((day) => ({
            time: day.time,
            value: day.amount,
            label: () => `${date.format(day.time)}: ${amountText(day.amount, unit, language)}`,
        }));
        return html`<compact-rain-gauge-chart
            class="chart daily-chart"
            style=${this.chartStyle(size)}
            kind="bars"
            .items=${items}
            .floor=${isInches(unit) ? 0.1 : 2}
            .language=${language}
            .heading=${this.text(layout === "normal" ? "common.daily_chart" : "common.daily_chart_short", { days: String(count) })}
            .caption=${layout === "upright"}
            .empty=${days && items.every((item) => item.value === null) ? this.text("common.no_data") : ""}
        ></compact-rain-gauge-chart>`;
    }

    private rateChart(unit: string, language: string): TemplateResult | typeof nothing {
        const config = this.config;
        const size = this.chartSize("rate");
        if (!config || !size) {
            return nothing;
        }
        const layout = layoutOf(config);
        const hours = this.rateHours();
        const end = Date.now();
        const start = end - hours * HOUR;
        const points = this.rates ?? [];
        const perHour = unit.includes("/") ? unit : `${unit}/h`;
        const time = dateFormat(language, {
            hour: "numeric",
            minute: "2-digit",
            ...(hours > 24 ? { weekday: "short" } : {}),
            timeZone: this.hass?.config?.time_zone,
        });
        // A reading from before the chart's start holds until the next one, so the chart starts with it.
        const items: ChartItem[] = points
            .filter((point, index) => point.time >= start || (points[index + 1]?.time ?? end) > start)
            .map((point) => ({
                time: Math.max(point.time, start),
                value: point.value,
                label: () => `${time.format(point.time)}: ${amountText(point.value, perHour, language)}`,
            }));
        return html`<compact-rain-gauge-chart
            class="chart rate-chart"
            style=${this.chartStyle(size)}
            kind="line"
            .items=${items}
            .start=${start}
            .end=${end}
            .floor=${rateFloor(unit)}
            .language=${language}
            .heading=${this.text(layout === "normal" ? "common.rate_chart" : "common.rate_chart_short", { hours: String(hours) })}
            .caption=${layout === "upright"}
            .empty=${this.rates && !items.length ? this.text("common.no_data") : ""}
        ></compact-rain-gauge-chart>`;
    }

    /** The colours given in the configuration; without them the card follows the theme. */
    private colours(): string {
        const styles: string[] = [];
        if (this.config?.fill_drop_colour) {
            styles.push(`--rain-gauge-fill-color: ${this.config.fill_drop_colour}`);
        }
        if (this.config?.border_colour) {
            styles.push(`--rain-gauge-outline-color: ${this.config.border_colour}`);
        }
        return styles.join("; ");
    }

    /**
     * A chart given in pixels is that high. The others share the room the card has left by their rows, and outside
     * a sections view, where a pixel height lets the card end where its parts do, have their rows' own height.
     */
    private chartStyle(size: ChartSize): string {
        if (size.pixels !== undefined) {
            return `flex: none; height: ${size.pixels}px`;
        }
        return this.endsWithParts() ? `flex: none; height: ${heightOf(size.rows)}px` : `flex: ${size.rows} 1 0`;
    }

    /** Whether the card is as high as its parts: outside a sections view, with a chart's height given in pixels. */
    private endsWithParts(): boolean {
        return this.layout !== "grid" && this.parts().charts.some((chart) => chart.pixels !== undefined);
    }

    /** The card takes its rows' height itself, as a sections view whose rows are set to automatic gives it none. */
    private ownHeight(): string {
        return this.endsWithParts() ? "height: auto" : `height: ${heightOf(this.rows())}px`;
    }

    /** Hands a gesture to Home Assistant, with the sensor of the part it was made on as the actions' entity. */
    private act(entity: string, gesture: Gesture): void {
        const { tap_action, hold_action, double_tap_action } = this.config ?? {};
        this.dispatchEvent(
            new CustomEvent("hass-action", {
                detail: { config: { entity, tap_action, hold_action, double_tap_action }, action: gesture },
                bubbles: true,
                composed: true,
            }),
        );
    }

    private text(key: string, values: Record<string, string> = {}): string {
        return Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), translate(this.language(), key));
    }

    private language(): string {
        return this.hass?.locale?.language || this.hass?.language || browserLanguage();
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookMessage,
            css`
                :host {
                    display: block;
                    height: 100%;
                    --tint: var(--secondary-text-color);
                    --rain: var(--rain-gauge-fill-color, #04acff);
                    --outline: var(--rain-gauge-outline-color, var(--secondary-text-color));
                }

                ha-card {
                    display: flex;
                    flex-direction: column;
                    box-sizing: border-box;
                    overflow: hidden;
                    transition: none;
                }

                /*
                 * The parts in a column, with a gap between each two and an edge above and below. The padding is 16 px
                 * with the card's border, and 12 px in the compact and upright layouts, which are for narrow cards. The
                 * border is taken off in the margin, as a panel view sets its width to a 0 without a unit. That makes
                 * the sum invalid, which leaves a margin at 0 but would leave the padding at 0 too.
                 */
                .content {
                    display: flex;
                    flex-direction: column;
                    flex: 1 1 auto;
                    min-height: 0;
                    box-sizing: border-box;
                    margin: calc(0px - var(--ha-card-border-width, 1px));
                    padding: 16px;
                    --drop: 84px;
                }
                .content.compact,
                .content.upright {
                    padding: 12px;
                }
                /* A row less its padding is 32 px: the drop's height, and the two lines of text beside it. */
                .content.compact {
                    --drop: 32px;
                }
                .content.upright {
                    --drop: 56px;
                }

                .gap,
                .edge {
                    display: block;
                    flex: none;
                }
                .gap {
                    height: 10px;
                }
                /* With no chart to take the spare room, the gaps grow first, by up to 12 px each, and the edges take the rest. */
                .loose .gap {
                    flex: 1000 0 10px;
                    height: auto;
                    max-height: 22px;
                }
                .loose .edge {
                    flex: 1 0 0;
                }

                .gauge {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    min-width: 0;
                }
                .compact .gauge {
                    gap: 10px;
                }
                .upright .gauge {
                    flex-direction: column;
                    gap: 6px;
                }

                .drop {
                    flex: none;
                }
                .drop svg {
                    display: block;
                    width: calc(var(--drop) * ${DROP_WIDTH} / ${DROP_HEIGHT});
                    height: var(--drop);
                    overflow: visible;
                }

                .level {
                    transition: transform 0.6s ease-out;
                }
                .fill {
                    fill: var(--rain);
                }
                .wave {
                    animation: wave 2.4s linear infinite;
                }
                @keyframes wave {
                    to {
                        transform: translateX(-25px);
                    }
                }
                .falling {
                    fill: var(--rain);
                    opacity: 0;
                    animation: fall 1.35s ease-in infinite;
                }
                @keyframes fall {
                    0% {
                        opacity: 0;
                        transform: translateY(0);
                    }
                    15% {
                        opacity: 0.9;
                    }
                    100% {
                        opacity: 0.9;
                        transform: translateY(var(--fall));
                    }
                }
                .mark {
                    stroke: var(--outline);
                    stroke-width: 1px;
                    vector-effect: non-scaling-stroke;
                    opacity: 0.6;
                }
                .outline {
                    fill: none;
                    stroke: var(--outline);
                    stroke-width: 2px;
                    vector-effect: non-scaling-stroke;
                    stroke-linejoin: round;
                }

                .figures {
                    flex: 1 1 auto;
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                }
                .upright .figures {
                    flex: none;
                    width: 100%;
                    text-align: center;
                }

                /* A text that doesn't fit its line is cut short. */
                .label,
                .value,
                .name,
                .past b {
                    display: block;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .label {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }
                .value {
                    font-size: 22px;
                    line-height: 26px;
                    font-weight: 500;
                    color: var(--primary-text-color);
                }
                .compact .total .value {
                    font-size: 18px;
                    line-height: 18px;
                }
                .compact .rate .value {
                    font-size: 12px;
                    line-height: 14px;
                }
                .upright .total .value {
                    font-size: 18px;
                    line-height: 24px;
                }
                .upright .rate .value {
                    font-size: 12px;
                    line-height: 18px;
                }

                /* As high as the figure it stands in for, with the button's target reaching past it. */
                .gone {
                    display: flex;
                    align-items: center;
                    gap: 2px;
                    height: 26px;
                    font-size: 13px;
                    color: var(--secondary-text-color);
                }
                .gone-text {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .compact .gone {
                    height: 14px;
                    font-size: 12px;
                }
                .upright .gone {
                    height: 18px;
                    justify-content: center;
                    font-size: 12px;
                }

                /*
                 * The bars stand on the text's baseline and reach the top of its digits, whatever the font: an inline
                 * flex box sits on the baseline, and a cap is the height of a capital or a digit.
                 */
                .intensity {
                    display: inline-flex;
                    align-items: flex-end;
                    vertical-align: baseline;
                    gap: 2px;
                    height: 1cap;
                    margin-inline-start: 6px;
                }
                /* Closer to the rate, or the narrowest card cuts them off in heavy rain. */
                .upright .intensity {
                    gap: 1px;
                    margin-inline-start: 3px;
                }
                .intensity i {
                    display: block;
                    width: 3px;
                    border-radius: 1px;
                    background: var(--divider-color, rgba(127, 127, 127, 0.3));
                }
                .intensity i:nth-child(1) {
                    height: 40%;
                }
                .intensity i:nth-child(2) {
                    height: 70%;
                }
                .intensity i:nth-child(3) {
                    height: 100%;
                }
                .intensity i.on {
                    background: var(--rain);
                }

                /* The totals in equal columns, each its name over its amount, with a thin line between them. */
                .totals {
                    flex: none;
                    display: flex;
                    border: 1px solid color-mix(in srgb, var(--tint) 22%, transparent);
                    border-radius: 7px;
                    background: color-mix(in srgb, var(--tint) 6%, transparent);
                }
                .past {
                    flex: 1;
                    min-width: 0;
                    padding: 5px 8px;
                    font-size: 11px;
                    line-height: 15px;
                    color: var(--secondary-text-color);
                }
                .compact .past {
                    padding: 5px;
                }
                .past + .past {
                    border-inline-start: 1px solid color-mix(in srgb, var(--tint) 12%, transparent);
                }
                .past b {
                    font-size: 14px;
                    line-height: 19px;
                    font-weight: 500;
                    color: var(--primary-text-color);
                }
                /* One to a row, the name left and the amount right. */
                .upright .totals {
                    flex-direction: column;
                }
                .upright .past {
                    flex: none;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 4px;
                    padding: 1px 6px;
                }
                .upright .past + .past {
                    border-inline-start: 0;
                    border-top: 1px solid color-mix(in srgb, var(--tint) 12%, transparent);
                }
                .upright .past b {
                    flex: none;
                    font-size: 13px;
                }

                /* Two charts of half a row are 22 px high in the compact layout, and a scale's value still fits in 20. */
                .chart {
                    min-height: 20px;
                }

                /* The lit area of a part that opens a sensor is drawn behind it, reaching a little past its texts. */
                .opens {
                    position: relative;
                    isolation: isolate;
                    cursor: pointer;
                    border-radius: 8px;
                }
                .opens:focus {
                    outline: none;
                }
                .opens:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }
                .opens:not(.drop, .totals)::before {
                    content: "";
                    position: absolute;
                    z-index: -1;
                    inset: 0 -6px;
                    border-radius: 8px;
                }
                @media (hover: hover) {
                    .opens:hover::before,
                    .gauge:has(> .drop:hover) .total.opens::before,
                    .totals.opens:hover {
                        background: color-mix(in srgb, var(--tint) 12%, transparent);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .level {
                        transition: none;
                    }
                    .wave,
                    .falling {
                        animation: none;
                    }
                }
            `,
        ];
    }
}

/** An amount without its unit for the small layouts, and without decimals from a hundred up, or a dash when it isn't known. */
export function bareAmount(amount: number | null, unit: string, language: string): string {
    if (amount === null) {
        return NO_VALUE;
    }
    const digits = amount >= 100 ? 0 : isInches(unit) ? 2 : 1;
    return numberFormat(language, { maximumFractionDigits: digits }).format(amount);
}

/** An amount in the locale, with its unit, or a dash when it isn't known. Inches get a decimal more than millimetres. */
export function amountText(amount: number | null, unit: string, language: string): string {
    if (amount === null) {
        return NO_VALUE;
    }
    const digits = isInches(unit) ? 2 : 1;
    return `${numberFormat(language, { maximumFractionDigits: digits }).format(amount)} ${unit}`;
}

declare global {
    interface HTMLElementTagNameMap {
        "compact-rain-gauge-card": CompactRainGaugeCard;
    }
}
