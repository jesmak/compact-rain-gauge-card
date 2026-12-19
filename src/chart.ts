/**
 * A small chart under the drop: bars of the rain day by day, or the rain rate over the last hours as a line. It is as
 * high as the card makes it. Pointing at it, touching it or moving along it with the arrow keys shows the value there.
 */
import { LitElement, css, html, nothing, svg } from "lit";
import type { CSSResultGroup, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { numberFormat } from "./format";
import { lookMessage, lookPlot, lookTip, nothingToShow } from "./look";

export interface ChartItem {
    time: number;
    value: number | null;
    /** What the tooltip says about it: its date or time, and its value. Made only when pointed at, as a week's rates can be many. */
    label: () => string;
}

const WIDTH = 100;
const HEIGHT = 32;
/** Room above the highest value, so a peak doesn't touch the top. */
const TOP = 2;
/** The plot's height in pixels until it has been measured. */
const PLOT_HEIGHT = 44;
/** The least room in pixels between two marker lines, and between the lowest and the baseline, so their values fit. */
const MARK_GAP = 16;
const BASELINE_GAP = 9;
/** The plot's least height for a message with its icon above the text, alone in it or with the heading in its corner. */
const MESSAGE_PX = 52;
const MESSAGE_HEADED_PX = 80;
/** In a plot lower than this the heading would be over the message, and is left out. */
const HEADING_PX = 40;

@customElement("compact-rain-gauge-chart")
export class CompactRainGaugeChart extends LitElement {
    @property() public kind: "bars" | "line" = "bars";
    @property({ attribute: false }) public items: ChartItem[] = [];
    /** The time span of a line chart; bars take one slot each. */
    @property({ type: Number }) public start = 0;
    @property({ type: Number }) public end = 0;
    /** The least the chart's top stands for, so a dry spell draws low rather than filling the chart. */
    @property({ type: Number }) public floor = 1;
    @property() public heading = "";
    /** Puts the heading under the plot, for a plot too narrow to have it inside. */
    @property({ type: Boolean }) public caption = false;
    /** What the chart says in place of its items when there are none to draw. */
    @property() public empty = "";
    /** The language the marker lines' values are written in. */
    @property() public language = "en";
    @state() private active?: number;
    /** The plot's height in pixels, which decides how many marker lines fit. */
    @state() private plotHeight = PLOT_HEIGHT;

    private readonly resizer =
        typeof ResizeObserver === "undefined"
            ? undefined
            : new ResizeObserver(([entry]) => {
                  const height = Math.round(entry.contentRect.height);
                  if (height > 0) {
                      this.plotHeight = height;
                  }
              });

    public connectedCallback(): void {
        super.connectedCallback();
        this.watch();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        this.resizer?.disconnect();
    }

    protected firstUpdated(): void {
        this.watch();
    }

    private watch(): void {
        const plot = this.renderRoot?.querySelector(".look-plot");
        if (plot) {
            this.resizer?.observe(plot);
        }
    }

    protected render(): TemplateResult {
        const top = this.items.reduce((highest, item) => Math.max(highest, item.value ?? 0), this.floor);
        const active = this.active === undefined ? undefined : this.items[this.active];
        const label = active?.label();
        const x = active === undefined ? 0 : this.xOf(this.active ?? 0);
        const marks = this.empty ? [] : marksUnder(top, roundValues(top), this.plotHeight);
        const headed = !this.caption && !(this.empty && this.plotHeight < HEADING_PX);
        const number = numberFormat(this.language);
        const at = (value: number) => `--at: ${100 - (heightOf(value, top) / HEIGHT) * 100}%`;
        return html`
            <div
                class="frame ${this.kind}"
                tabindex="0"
                role="img"
                aria-label=${[this.heading, this.empty, label].filter(Boolean).join(", ")}
                @pointerdown=${this.point}
                @pointermove=${this.point}
                @pointerleave=${(event: PointerEvent) => {
                    // A finger lifted leaves its value to be read, until the chart loses its focus
                    if (event.pointerType !== "touch") {
                        this.active = undefined;
                    }
                }}
                @blur=${() => (this.active = undefined)}
                @keydown=${this.step}
            >
                <div class="look-plot">
                    <div class="area">
                        <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="none" aria-hidden="true">
                            ${this.kind === "bars" ? this.bars(top) : this.line(top)}
                            ${
                                active === undefined || this.kind === "bars"
                                    ? nothing
                                    : svg`<line class="cursor" x1=${x} x2=${x} y1="0" y2=${HEIGHT}></line>`
                            }
                        </svg>
                    </div>
                    ${marks.map((mark) => html`<i class="mark" style=${at(mark)}></i>`)}
                    ${marks.map((mark) => html`<span class="look-plate value" style=${at(mark)}>${number.format(mark)}</span>`)}
                    ${headed ? html`<span class="look-plate look-legend" title=${this.heading}>${this.heading}</span>` : nothing}
                    ${this.empty ? nothingToShow("mdi:chart-line", this.empty, { middle: true, beside: this.plotHeight < (this.caption ? MESSAGE_PX : MESSAGE_HEADED_PX) }) : nothing}
                </div>
                ${
                    active === undefined
                        ? nothing
                        : html`<div class="tips">
                              <div class="look-tip" style="left: ${x}%; transform: translateX(-${x}%)">${label}</div>
                          </div>`
                }
            </div>
            ${this.caption ? html`<div class="caption" title=${this.heading}>${this.heading}</div>` : nothing}
        `;
    }

    private bars(top: number): TemplateResult {
        const slot = WIDTH / Math.max(this.items.length, 1);
        return svg`${this.items.map((item, index) => {
            const height = item.value ? Math.max(heightOf(item.value, top), 0.8) : 0;
            return svg`<rect class=${index === this.active ? "bar active" : "bar"} x=${index * slot + slot * 0.15}
        y=${HEIGHT - height} width=${slot * 0.7} height=${height}></rect>`;
        })}`;
    }

    /** A step line: a reading holds until the next one, as the rain of an hour does. */
    private line(top: number): TemplateResult {
        const points = this.items.filter((item) => item.value !== null);
        if (points.length === 0) {
            return svg``;
        }
        let path = "";
        points.forEach((point, index) => {
            const x = this.xAt(point.time);
            const y = HEIGHT - heightOf(point.value ?? 0, top);
            path += index === 0 ? `M${x} ${y}` : ` H${x} V${y}`;
        });
        path += ` H${WIDTH}`;
        const under = `${path} V${HEIGHT} H${this.xAt(points[0].time)} Z`;
        return svg`<path class="under" d=${under}></path><path class="stroke" d=${path}></path>`;
    }

    private xAt(time: number): number {
        const span = this.end - this.start;
        return span > 0 ? Math.min(Math.max(((time - this.start) / span) * WIDTH, 0), WIDTH) : 0;
    }

    private xOf(index: number): number {
        if (this.kind === "bars") {
            const slot = WIDTH / Math.max(this.items.length, 1);
            return index * slot + slot / 2;
        }
        return this.xAt(this.items[index].time);
    }

    /** The item under the pointer: the bar in its slot, or the reading in force at that moment of the line. */
    private point(event: PointerEvent): void {
        const box = this.renderRoot.querySelector(".area")?.getBoundingClientRect();
        if (!box || box.width <= 0 || this.items.length === 0 || this.empty) {
            return;
        }
        const share = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 0.9999);
        this.active = indexAt(this.kind, this.items, share, this.start, this.end);
    }

    /** The arrow keys move from item to item, starting from the latest. */
    private step(event: KeyboardEvent): void {
        const by = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
        if (by === 0 || this.items.length === 0 || this.empty) {
            return;
        }
        event.preventDefault();
        const last = this.items.length - 1;
        this.active = this.active === undefined ? last : Math.min(Math.max(this.active + by, 0), last);
    }

    static get styles(): CSSResultGroup {
        return [
            lookMessage,
            lookPlot,
            lookTip,
            css`
                :host {
                    display: flex;
                    flex-direction: column;
                    min-height: 0;
                }
                /* A chart reads left to right in any language, as its time does. */
                .frame {
                    direction: ltr;
                    position: relative;
                    flex: 1 1 0;
                    min-height: 0;
                    border-radius: 7px;
                    touch-action: pan-y;
                }
                .frame:focus {
                    outline: none;
                }
                .frame:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }
                .look-plot {
                    position: absolute;
                    inset: 0;
                }
                .area,
                .tips {
                    position: absolute;
                    inset: 0;
                }
                .tips {
                    pointer-events: none;
                }
                /* The bars at the plot's sides keep a few pixels from its edge. */
                .bars .area,
                .bars .tips {
                    inset: 0 4px;
                }
                svg {
                    display: block;
                    width: 100%;
                    height: 100%;
                }
                .mark {
                    position: absolute;
                    top: var(--at);
                    left: 0;
                    right: 0;
                    border-top: 1px solid color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }
                /* On its line, but never over the plot's edge. */
                .value {
                    top: clamp(8px, var(--at), calc(100% - 8px));
                    left: 3px;
                    transform: translateY(-50%);
                    font-variant-numeric: tabular-nums;
                }
                /* A block rather than the shared flex box, whose text can't end in an ellipsis. */
                .look-plate.look-legend {
                    display: block;
                    top: 3px;
                    right: 3px;
                    max-width: calc(100% - 6px);
                    box-sizing: border-box;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .caption {
                    flex: none;
                    padding-top: 2px;
                    font-size: 10.5px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                    text-align: center;
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                }
                .bar,
                .under {
                    fill: var(--rain-gauge-fill-color, #04acff);
                }
                .bar {
                    opacity: 0.8;
                }
                .bar.active {
                    opacity: 1;
                }
                .under {
                    opacity: 0.3;
                }
                .stroke {
                    fill: none;
                    stroke: var(--rain-gauge-fill-color, #04acff);
                    stroke-width: 1.5px;
                    vector-effect: non-scaling-stroke;
                }
                .cursor {
                    stroke: var(--secondary-text-color);
                    stroke-width: 1px;
                    vector-effect: non-scaling-stroke;
                }
                .look-tip {
                    bottom: calc(100% + 4px);
                }
            `,
        ];
    }
}

/** How high a value stands in the chart, in its units, when the chart's top stands for `top`. */
function heightOf(value: number, top: number): number {
    return (value / top) * (HEIGHT - TOP);
}

/** The round values up to a top, 1, 2 and 5 times a power of ten, largest first so the lines reach up the chart. */
export function roundValues(top: number): number[] {
    const values: number[] = [];
    for (let power = -2; 10 ** power <= top; power++) {
        for (const step of [1, 2, 5]) {
            const value = parseFloat((step * 10 ** power).toPrecision(1));
            if (value <= top) {
                values.push(value);
            }
        }
    }
    return values.reverse();
}

/**
 * The values to draw marker lines at, lowest first: the candidates, taken in order of preference, that the chart
 * reaches, leaving out any too close to the baseline or to a line already kept for their values to fit in a plot that
 * many pixels high.
 */
export function marksUnder(top: number, candidates: number[], plotHeight = PLOT_HEIGHT): number[] {
    const pixels = (value: number) => heightOf(value, top) * (plotHeight / HEIGHT);
    const marks: number[] = [];
    for (const value of candidates) {
        const clear = marks.every((mark) => Math.abs(pixels(value) - pixels(mark)) >= MARK_GAP);
        if (value <= top && pixels(value) >= BASELINE_GAP && clear) {
            marks.push(value);
        }
    }
    return marks.sort((a, b) => a - b);
}

/** Which item a share of the chart's width points at. */
export function indexAt(kind: "bars" | "line", items: ChartItem[], share: number, start: number, end: number): number {
    if (kind === "bars") {
        return Math.min(Math.floor(share * items.length), items.length - 1);
    }
    const time = start + share * (end - start);
    let found = 0;
    items.forEach((item, index) => {
        if (item.time <= time) {
            found = index;
        }
    });
    return found;
}

declare global {
    interface HTMLElementTagNameMap {
        "compact-rain-gauge-chart": CompactRainGaugeChart;
    }
}
