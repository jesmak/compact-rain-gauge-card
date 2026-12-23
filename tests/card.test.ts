import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { amountText, bareAmount } from "../src/compact-rain-gauge-card";
import type { CompactRainGaugeCard } from "../src/compact-rain-gauge-card";
import type { CompactRainGaugeCardEditor } from "../src/editor";
import type { HomeAssistant } from "../src/hass";
import type { CompactRainGaugeCardConfig } from "../src/types";

const RAIN = "sensor.rain_today";
const RATE = "sensor.rain_rate";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** What the recorder answers: a day's rain for each of the last days, and the rate's readings. */
interface Recorder {
    days?: number[];
    rates?: Array<[number, number]>;
    calls?: Array<Record<string, unknown>>;
}

function recorder({ days = [], rates = [], calls = [] }: Recorder) {
    return async <T>(message: Record<string, unknown>): Promise<T> => {
        calls.push(message);
        const now = Date.now();
        if (message.type === "recorder/statistics_during_period") {
            // days[0] is today, days[1] yesterday, and so on.
            return { [RAIN]: days.map((max, ago) => ({ start: now - ago * DAY, max })) } as T;
        }
        return {
            [RATE]: rates.map(([hoursAgo, value]) => ({ s: String(value), lu: (now - hoursAgo * HOUR) / 1000 })),
        } as T;
    };
}

async function settled(element: CompactRainGaugeCard): Promise<void> {
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await element.updateComplete;
}

function hass(rain = "10", rate = "0.4", language = "en", history: Recorder = {}): HomeAssistant {
    const entity = (id: string, state: string) => ({
        entity_id: id,
        state,
        last_changed: "2026-09-22",
        attributes: { unit_of_measurement: "mm", device_class: "precipitation" },
    });
    return {
        locale: { language },
        states: { [RAIN]: entity(RAIN, rain), [RATE]: entity(RATE, rate) },
        formatEntityState: (entity) => `${entity.state} ${entity.attributes.unit_of_measurement}`,
        callWS: recorder(history),
    };
}

async function card(state: HomeAssistant, config: Partial<CompactRainGaugeCardConfig> = {}): Promise<CompactRainGaugeCard> {
    const element = document.createElement("compact-rain-gauge-card") as CompactRainGaugeCard;
    element.setConfig({ type: "custom:compact-rain-gauge-card", entity: RAIN, ...config } as never);
    element.hass = state;
    document.body.append(element);
    await element.updateComplete;
    return element;
}

function root(element: CompactRainGaugeCard): ShadowRoot {
    if (!element.shadowRoot) {
        throw new Error("the card rendered nothing");
    }
    return element.shadowRoot;
}

function fillTop(element: CompactRainGaugeCard): number {
    const style = root(element).querySelector(".level")?.getAttribute("style") ?? "";
    return Number(/translateY\(([-\d.]+)px\)/.exec(style)?.[1]);
}

function texts(element: CompactRainGaugeCard): string[] {
    return [...root(element).querySelectorAll(".value")].map((node) => node.textContent?.trim() ?? "");
}

/** What the card says in place of the gauge. */
function words(element: CompactRainGaugeCard): string | undefined {
    return root(element).querySelector(".look-message-words")?.textContent?.trim();
}

beforeEach(() => {
    document.body.innerHTML = "";
});

describe("the gauge", () => {
    it("shows the total and the rate, with their labels", async () => {
        const element = await card(hass(), { hourly_rate_entity: RATE });
        expect(texts(element)).toEqual(["10 mm", "0.4 mm/h"]);
        const labels = [...root(element).querySelectorAll(".label")].map((node) => node.textContent);
        expect(labels).toEqual(["Rainfall", "Rate"]);
    });

    it("shows only the total without a rate sensor", async () => {
        expect(texts(await card(hass()))).toEqual(["10 mm"]);
    });

    it("fills the drop in proportion to the full level", async () => {
        // The fill rises from y 126 (empty) to y 4 (full): half full is half of the way.
        expect(fillTop(await card(hass("10")))).toBeCloseTo(126 - 0.5 * 122);
        expect(fillTop(await card(hass("10"), { max_level: 10 }))).toBeCloseTo(4);
        expect(fillTop(await card(hass("0")))).toBeCloseTo(126);
    });

    it("stays empty and shows a dash while the sensor is unavailable", async () => {
        const element = await card(hass("unavailable"));
        expect(fillTop(element)).toBeCloseTo(126);
        expect(texts(element)).toEqual(["—"]);
    });

    it("speaks the viewer's language, whatever an old language option says, and takes its own colours", async () => {
        const element = await card(hass("10", "0", "fi"), {
            language: "en",
            hourly_rate_entity: RATE,
            fill_drop_colour: "teal",
            border_colour: "rgba(255,255,255,.1)",
        });
        expect([...root(element).querySelectorAll(".label")].map((node) => node.textContent)).toEqual(["Sademäärä", "Voimakkuus"]);
        const style = root(element).querySelector("ha-card")?.getAttribute("style");
        expect(style).toContain("--rain-gauge-fill-color: teal");
        expect(style).toContain("--rain-gauge-outline-color: rgba(255,255,255,.1)");
    });

    it("says so when the sensor isn't there", async () => {
        const element = await card(hass(), { entity: "sensor.gone" });
        expect(words(element)).toBe("Sensor not found");
        expect(root(element).querySelector(".look-ids")?.textContent?.trim()).toBe("sensor.gone");
        expect(root(element).querySelector(".look-beside, .look-header")).toBeNull();
    });

    it("keeps its header and its height without its sensor, and has the icon beside the text in one row", async () => {
        const config = { entity: "sensor.gone", layout: "compact", show_header: true } as const;
        const element = await card(hass(), config);
        expect(root(element).querySelector(".look-title")?.textContent).toBe("Rainfall");
        expect(root(element).querySelector(".look-beside")).not.toBeNull();
        const height = (from: CompactRainGaugeCard) => root(from).querySelector<HTMLElement>("ha-card")?.style.height;
        expect(height(element)).toBe(height(await card(hass(), { ...config, entity: RAIN })));
    });

    it.each(["normal", "compact", "upright"] as const)("says that the rate's sensor isn't there in the %s layout", async (layout) => {
        const element = await card(hass(), { layout, hourly_rate_entity: "sensor.gone" });
        expect(texts(element)).toEqual(["10 mm"]);
        expect(root(element).querySelector(".gone-text")?.textContent).toBe("Sensor not found");
        const actions = vi.fn();
        element.addEventListener("hass-action", actions);
        const button = root(element).querySelector(".look-ids-button");
        button?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true }));
        expect(actions).not.toHaveBeenCalled();
    });

    it("says so in a chart the recorder has nothing for, and not before it has answered", async () => {
        const charts = { hourly_rate_entity: RATE, show_daily_chart: true, show_rate_chart: true };
        const element = await card(hass("unavailable", "unavailable"), charts);
        const said = () => [...root(element).querySelectorAll("compact-rain-gauge-chart")].map((chart) => chart.empty);
        expect(said()).toEqual(["", ""]);
        await settled(element);
        expect(said()).toEqual(["No data", "No data"]);
        const dry = await card(hass("0"), { show_daily_chart: true });
        await settled(dry);
        expect(root(dry).querySelector("compact-rain-gauge-chart")?.empty).toBe("");
    });

    it("gives every card a drop clip of its own", async () => {
        const one = await card(hass());
        const other = await card(hass());
        const id = (element: CompactRainGaugeCard) => root(element).querySelector("clipPath")?.id;
        expect(id(one)).not.toEqual(id(other));
    });

    it("shows its picker stub with no rain sensor as a hint, and asks for no history", async () => {
        const state = { ...hass(), states: {} };
        const calls = vi.fn();
        state.callWS = async <T>(message: Record<string, unknown>) => (calls(message), undefined as T);
        const stub = (customElements.get("compact-rain-gauge-card") as unknown as typeof CompactRainGaugeCard).getStubConfig(state);
        expect(stub).toEqual({});
        const element = document.createElement("compact-rain-gauge-card") as CompactRainGaugeCard;
        element.setConfig({ type: "custom:compact-rain-gauge-card", ...stub } as never);
        element.hass = state;
        document.body.append(element);
        await settled(element);
        expect(words(element)).toBe("Select a sensor in the card's settings");
        expect(calls).not.toHaveBeenCalled();
    });

    it("refuses a sensor that isn't an entity id", () => {
        const element = document.createElement("compact-rain-gauge-card") as CompactRainGaugeCard;
        expect(() => element.setConfig({ type: "custom:compact-rain-gauge-card", entity: [RAIN] } as never)).toThrow();
    });

    it("refuses a full drop that isn't a number, as the editor does", () => {
        const config = { type: "custom:compact-rain-gauge-card", entity: RAIN, max_level: "auto" } as never;
        const element = document.createElement("compact-rain-gauge-card") as CompactRainGaugeCard;
        const form = document.createElement("compact-rain-gauge-card-editor") as CompactRainGaugeCardEditor;
        expect(() => element.setConfig(config)).toThrow();
        expect(() => form.setConfig(config)).toThrow();
    });
});

describe("the size of the card", () => {
    const everything = { hourly_rate_entity: RATE, show_totals: true, show_daily_chart: true, show_rate_chart: true };

    it.each([
        ["normal", [9, 12, 12], 2],
        ["compact", [6, 6, 9], 1],
        ["upright", [4, 4, 5], 3],
    ] as const)("follows from the %s layout and the parts shown, and can't be set by hand", async (layout, columns, rows) => {
        const options = (total: number) => ({
            min_columns: columns[0],
            columns: columns[1],
            max_columns: columns[2],
            rows: total,
            min_rows: total,
            max_rows: total,
        });
        expect((await card(hass(), { layout })).getGridOptions()).toEqual(options(rows));
        const full = await card(hass(), { layout, show_header: true, ...everything });
        expect(full.getGridOptions()).toEqual(options(rows + 4));
        expect(root(full).querySelector("ha-card")?.getAttribute("style")).toContain(`height: ${(rows + 4) * 64 - 8}px`);
    });

    it("holds the charts' places before the recorder has answered", async () => {
        const state = hass();
        state.callWS = () => new Promise(() => undefined);
        const element = await card(state, everything);
        expect(root(element).querySelectorAll(".chart")).toHaveLength(2);
        expect([...root(element).querySelectorAll(".past b")].map((node) => node.textContent)).toEqual(["—", "—", "—"]);
    });

    it("has no row for a rate chart without its sensor, nor for a header with no title and no icon", async () => {
        const rows = async (config: Partial<CompactRainGaugeCardConfig>) => (await card(hass(), config)).getGridOptions().rows;
        expect(await rows({ show_rate_chart: true })).toBe(2);
        expect(await rows({ show_header: true, title: " " })).toBe(2);
        expect(await rows({ show_header: true, title: " ", icon: "mdi:water" })).toBe(3);
        expect(await rows({ show_header: true })).toBe(3);
    });

    it("shows a title given as a bare number", async () => {
        const element = await card(hass(), { show_header: true, title: 2026 } as never);
        expect(root(element).querySelector(".look-title")?.textContent).toBe("2026");
    });

    it("ends where its parts do with a chart in pixels, but on whole rows in a sections view", async () => {
        const element = await card(hass(), { show_daily_chart: true, daily_chart_height: 90 });
        const style = () => root(element).querySelector("ha-card")?.getAttribute("style");
        expect(style()).toContain("height: auto");
        element.layout = "grid";
        await element.updateComplete;
        expect(style()).toContain("height: 248px");
    });

    it.each([{ layout: "wide" }, { daily_chart_rows: 4 }, { rate_chart_height: "tall" }])("refuses %o", (extra) => {
        const element = document.createElement("compact-rain-gauge-card") as CompactRainGaugeCard;
        expect(() => element.setConfig({ type: "custom:compact-rain-gauge-card", entity: RAIN, ...extra } as never)).toThrow();
    });
});

describe("tapping, holding and double tapping", () => {
    let actions: string[];
    const listen = (element: CompactRainGaugeCard) =>
        element.addEventListener("hass-action", (event) => {
            actions.push((event as CustomEvent<{ action: string }>).detail.action);
        });
    const cardOf = (element: CompactRainGaugeCard) => root(element).querySelector(".total") as HTMLElement;

    beforeEach(() => {
        actions = [];
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
    });

    it("opens the sensor of the part tapped, and both from one place in the compact layout", async () => {
        const opened = async (selector: string, config: Partial<CompactRainGaugeCardConfig>) => {
            const element = await card(hass(), { hourly_rate_entity: RATE, show_totals: true, ...config });
            let entity: string | undefined;
            element.addEventListener("hass-action", (event) => {
                entity = (event as CustomEvent<{ config: { entity: string } }>).detail.config.entity;
            });
            root(element)
                .querySelector(selector)
                ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
            return entity;
        };
        expect(await opened(".drop", {})).toBe(RAIN);
        expect(await opened(".total", {})).toBe(RAIN);
        expect(await opened(".rate", {})).toBe(RATE);
        expect(await opened(".totals", {})).toBe(RAIN);
        expect(await opened(".rate", { layout: "compact" })).toBe(RAIN);
    });

    it("is a button that the keyboard can press", async () => {
        const element = await card(hass());
        listen(element);
        const haCard = cardOf(element);
        expect(haCard.getAttribute("role")).toBe("button");
        expect(haCard.getAttribute("tabindex")).toBe("0");
        haCard.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
        expect(actions).toEqual(["tap"]);
    });

    it("is no button when tapping does nothing", async () => {
        const haCard = cardOf(await card(hass(), { tap_action: { action: "none" } }));
        expect(haCard.hasAttribute("role")).toBe(false);
        expect(haCard.hasAttribute("tabindex")).toBe(false);
    });

    it("tells a hold from a tap when it has a hold action", async () => {
        const element = await card(hass(), { hold_action: { action: "more-info" } });
        listen(element);
        const haCard = cardOf(element);
        haCard.dispatchEvent(new PointerEvent("pointerdown", { button: 0 }));
        vi.advanceTimersByTime(600);
        haCard.dispatchEvent(new Event("pointerup"));
        haCard.click();
        expect(actions).toEqual(["hold"]);
    });

    it("tells a double tap from two taps when it has a double tap action", async () => {
        const element = await card(hass(), { double_tap_action: { action: "toggle" } });
        listen(element);
        const haCard = cardOf(element);
        haCard.click();
        haCard.click();
        vi.advanceTimersByTime(300);
        expect(actions).toEqual(["double_tap"]);

        haCard.click();
        vi.advanceTimersByTime(300);
        expect(actions).toEqual(["double_tap", "tap"]);
    });
});

describe("what the recorder adds", () => {
    const thirtyDays = (peak: number) => Array.from({ length: 30 }, (_, ago) => (ago === 3 ? peak : 1));

    it("shows yesterday's rain and that of the last 7 and 30 days, today's from the sensor", async () => {
        const element = await card(hass("10", "0", "en", { days: thirtyDays(20) }), {
            show_totals: true,
        });
        await settled(element);
        const extras = [...root(element).querySelectorAll(".past")].map(
            (node) => `${node.querySelector(".name")?.textContent} ${node.querySelector("b")?.textContent}`,
        );
        // Today is 10 from the sensor; the rest are 1 but for 20 three days ago.
        expect(extras).toEqual(["Yesterday 1 mm", "Past 7 days 35 mm", "Past 30 days 58 mm"]);
    });

    it("asks again after midnight rather than put today's rain on yesterday", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        try {
            const calls: Array<Record<string, unknown>> = [];
            const yesterday = (element: CompactRainGaugeCard) => root(element).querySelector(".past b")?.textContent;
            vi.setSystemTime(new Date(2026, 9, 14, 23, 58));
            const element = await card(hass("12", "0", "en", { days: [12, 3], calls }), { show_totals: true });
            await settled(element);
            expect(yesterday(element)).toBe("3 mm");
            vi.setSystemTime(new Date(2026, 9, 15, 0, 2));
            element.hass = hass("0", "0", "en", { days: [0, 12], calls });
            await settled(element);
            expect(yesterday(element)).toBe("12 mm");
            expect(calls).toHaveLength(2);
        } finally {
            vi.useRealTimers();
        }
    });

    it("asks again after midnight while the sensor stays the same", async () => {
        vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
        try {
            const calls: Array<Record<string, unknown>> = [];
            const yesterday = (element: CompactRainGaugeCard) => root(element).querySelector(".past b")?.textContent;
            vi.setSystemTime(new Date(2026, 9, 14, 23, 58));
            const state = hass("12", "0", "en", { days: [12, 3], calls });
            const element = await card(state, { show_totals: true });
            await settled(element);
            expect(yesterday(element)).toBe("3 mm");
            state.callWS = recorder({ days: [0, 12], calls });
            vi.advanceTimersByTime(3 * 60_000);
            await settled(element);
            expect(yesterday(element)).toBe("12 mm");
            expect(calls).toHaveLength(2);
        } finally {
            vi.useRealTimers();
        }
    });

    it("asks again when it comes back to the page after a while", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        try {
            const calls: Array<Record<string, unknown>> = [];
            vi.setSystemTime(new Date(2026, 9, 14, 12, 0));
            const element = await card(hass("12", "0", "en", { days: [12, 3], calls }), { show_totals: true });
            await settled(element);
            element.remove();
            vi.setSystemTime(new Date(2026, 9, 14, 12, 20));
            document.body.append(element);
            await settled(element);
            expect(calls).toHaveLength(2);
        } finally {
            vi.useRealTimers();
        }
    });

    it("asks again for a configuration changed while it was asking", async () => {
        const calls: Array<Record<string, unknown>> = [];
        const element = await card(hass("10", "0", "en", { days: [10, 4], calls }), { show_daily_chart: true });
        element.setConfig({ type: "custom:compact-rain-gauge-card", entity: RAIN, show_daily_chart: true, show_totals: true });
        await settled(element);
        await settled(element);
        expect(calls).toHaveLength(2);
        expect(root(element).querySelector(".past b")?.textContent).toBe("4 mm");
    });

    it("keeps what it shows when the recorder fails, and says so in the console", async () => {
        const state = hass("10", "0", "en", { days: [10, 4] });
        const element = await card(state, { show_totals: true });
        await settled(element);
        const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
        try {
            state.callWS = () => Promise.reject(new Error("recorder down"));
            await (element as unknown as { refresh(): Promise<void> }).refresh();
            await settled(element);
            expect(root(element).querySelector(".past b")?.textContent).toBe("4 mm");
            expect(warn).toHaveBeenCalledOnce();
        } finally {
            warn.mockRestore();
        }
    });

    it("asks again for a new day at most once a minute, even while the recorder keeps failing", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        try {
            vi.setSystemTime(new Date(2026, 8, 22, 23, 59, 30));
            const state = hass("10", "0", "en", { days: [10, 4] });
            const element = await card(state, { show_totals: true });
            await settled(element);
            let asked = 0;
            state.callWS = () => {
                asked++;
                return Promise.reject(new Error("recorder down"));
            };
            const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
            const rain = async (amount: string) => {
                const next = hass(amount, "0", "en");
                next.callWS = state.callWS;
                element.hass = next;
                await settled(element);
            };
            try {
                // Past midnight, but within a minute of the last ask.
                vi.setSystemTime(new Date(2026, 8, 23, 0, 0, 10));
                await rain("11");
                expect(asked).toBe(0);
                // A minute on, once, and not again on every new reading.
                vi.setSystemTime(new Date(2026, 8, 23, 0, 0, 40));
                for (const amount of ["12", "13", "14"]) {
                    await rain(amount);
                }
                expect(asked).toBe(1);
            } finally {
                warn.mockRestore();
            }
        } finally {
            vi.useRealTimers();
        }
    });

    it("opens nothing from a chart, which is for pointing at", async () => {
        const element = await card(hass("10", "0", "en", { days: [10, 4] }), {
            hourly_rate_entity: RATE,
            show_daily_chart: true,
            show_rate_chart: true,
            hold_action: { action: "more-info" },
        });
        await settled(element);
        const actions: string[] = [];
        element.addEventListener("hass-action", (event) => actions.push((event as CustomEvent<{ action: string }>).detail.action));
        const charts = [...root(element).querySelectorAll(".chart")];
        expect(charts).toHaveLength(2);
        vi.useFakeTimers();
        try {
            for (const chart of charts) {
                const frame = chart.shadowRoot?.querySelector(".frame");
                frame?.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
                frame?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, button: 0, clientX: 10 }));
                vi.advanceTimersByTime(600);
            }
            expect(actions).toEqual([]);
        } finally {
            vi.useRealTimers();
        }
    });

    it("asks the recorder nothing when no option needs it", async () => {
        const calls: Array<Record<string, unknown>> = [];
        const element = await card(hass("10", "0", "en", { calls }));
        await settled(element);
        expect(calls).toEqual([]);
    });

    it("draws the days as bars and the rate as a line, as long as asked", async () => {
        const element = await card(
            hass("10", "0.4", "en", {
                days: thirtyDays(20),
                rates: [
                    [30, 1],
                    [2, 0.4],
                ],
            }),
            {
                hourly_rate_entity: RATE,
                show_daily_chart: true,
                daily_chart_days: 7,
                show_rate_chart: true,
                rate_chart_hours: 12,
            },
        );
        await settled(element);
        const daily = root(element).querySelector(".daily-chart") as HTMLElement & {
            items: unknown[];
            heading: string;
        };
        const rate = root(element).querySelector(".rate-chart") as HTMLElement & {
            items: unknown[];
            heading: string;
        };
        expect(daily.items).toHaveLength(7);
        expect(daily.heading).toBe("Rain, last 7 days");
        // The reading from 30 hours ago still holds when the 12 hours start, so the line starts with it there.
        const line = rate as unknown as { items: Array<{ time: number; value: number }>; start: number };
        expect(line.items.map((item) => item.value)).toEqual([1, 0.4]);
        expect(line.items[0].time).toBe(line.start);
        expect(rate.heading).toBe("Rain rate, last 12 h");
    });

    it("keeps a shower that came between two reads of the history, also when the recorder hasn't written it by the next one", async () => {
        vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 8, 22, 12, 0) });
        const calls: Array<Record<string, unknown>> = [];
        const state = hass("10", "0", "en", { rates: [[2, 0]], calls });
        const element = await card(state, { hourly_rate_entity: RATE, show_rate_chart: true });
        await settled(element);
        const start = Date.now();
        const change = async (minutes: number, rate: string) => {
            vi.setSystemTime(start + minutes * 60_000);
            const entity = { ...element.hass!.states[RATE]!, state: rate, last_changed: new Date().toISOString() };
            element.hass = { ...element.hass!, states: { ...element.hass!.states, [RATE]: entity } };
            await settled(element);
            const chart = root(element).querySelector(".rate-chart") as unknown as { items: Array<{ value: number }> };
            return chart.items.map((item) => item.value);
        };
        expect(await change(3, "6.5")).toEqual([0, 6.5]);
        expect(await change(5, "0")).toEqual([0, 6.5, 0]);
        expect(await change(14.95, "3.2")).toEqual([0, 6.5, 0, 3.2]);
        expect(calls).toHaveLength(1);
        expect((await change(15, "0")).slice(-2)).toEqual([3.2, 0]);
        expect(calls).toHaveLength(2);
        vi.useRealTimers();
    });
});

describe("the drop", () => {
    it("has marks at round values, unless told not to", async () => {
        expect(root(await card(hass())).querySelectorAll(".mark")).toHaveLength(3);
        const plain = await card(hass(), { show_scale: false });
        expect(root(plain).querySelectorAll(".mark")).toHaveLength(0);
    });

    it("moves while the rate says it rains, unless told not to", async () => {
        const raining = await card(hass("10", "2"), { hourly_rate_entity: RATE });
        expect(root(raining).querySelector(".wave")).not.toBeNull();
        expect(root(raining).querySelectorAll(".falling").length).toBeGreaterThan(0);
        const still = await card(hass("10", "2"), { hourly_rate_entity: RATE, animate_rain: false });
        expect(root(still).querySelector(".wave")).toBeNull();
        const dry = await card(hass("10", "0"), { hourly_rate_entity: RATE });
        expect(root(dry).querySelector(".wave")).toBeNull();
    });

    it("shows how hard it rains beside the rate, unless told not to", async () => {
        const element = await card(hass("10", "5"), { hourly_rate_entity: RATE });
        const indicator = root(element).querySelector(".intensity");
        expect(indicator?.getAttribute("title")).toBe("Moderate rain");
        expect(indicator?.querySelectorAll("i.on")).toHaveLength(2);
        const plain = await card(hass("10", "5"), { hourly_rate_entity: RATE, show_intensity: false });
        expect(root(plain).querySelector(".intensity")).toBeNull();
    });

    it("says nothing of how hard it rains while the rate is unavailable", async () => {
        const element = await card(hass("10", "unavailable"), { hourly_rate_entity: RATE });
        expect(root(element).querySelector(".intensity")).toBeNull();
        expect(root(element).querySelector(".rate")?.getAttribute("aria-label")).not.toContain("Not raining");
    });
});

describe("the amounts of recent days", () => {
    it("have a decimal in millimetres and two in inches, and a dash when unknown", () => {
        expect(amountText(2.46, "mm", "en")).toBe("2.5 mm");
        expect(amountText(0.04, "in", "en")).toBe("0.04 in");
        expect(amountText(0.43, "in/h", "en")).toBe("0.43 in/h");
        expect(amountText(null, "mm", "en")).toBe("—");
    });
});

describe("the charts' language", () => {
    it("is the viewer's", async () => {
        const element = await card(hass("10", "0.4", "fi", { days: [10, 4] }), {
            hourly_rate_entity: RATE,
            show_daily_chart: true,
            show_rate_chart: true,
        });
        await settled(element);
        const charts = [...root(element).querySelectorAll(".chart")] as Array<HTMLElement & { language: string }>;
        expect(charts.map((chart) => chart.language)).toEqual(["fi", "fi"]);
    });
});

describe("the charts' floors", () => {
    it("come from the sensor each chart shows, the rate's in its own unit", async () => {
        const state = hass("10", "0.4", "en", { days: [1, 0.5] });
        state.states[RATE] = {
            entity_id: RATE,
            state: "0.4",
            last_changed: "2026-09-22",
            attributes: { unit_of_measurement: "mm/d", device_class: "precipitation_intensity" },
        };
        const element = await card(state, { hourly_rate_entity: RATE, show_daily_chart: true, show_rate_chart: true });
        await settled(element);
        const charts = [...root(element).querySelectorAll(".chart")] as Array<HTMLElement & { floor: number }>;
        expect(charts.map((chart) => chart.floor)).toEqual([2, 24]);
    });
});

describe("the small layouts", () => {
    it("have short names, and totals without the unit the figure above them has", async () => {
        const element = await card(hass("10", "0", "fi", { days: Array.from({ length: 30 }, () => 4.5) }), {
            layout: "compact",
            hourly_rate_entity: RATE,
            show_totals: true,
            show_daily_chart: true,
        });
        await settled(element);
        const texts = (selector: string) => [...root(element).querySelectorAll(selector)].map((node) => node.textContent);
        expect(texts(".past .name")).toEqual(["Eilen", "7 pv", "30 pv"]);
        expect(texts(".past b")).toEqual(["4,5", "37", "141"]);
        expect(root(element).querySelector(".past")?.getAttribute("title")).toBe("Eilen 4,5 mm");
        expect((root(element).querySelector(".daily-chart") as HTMLElement & { heading: string }).heading).toBe("Määrä, 14 pv");
    });

    it("leave out the decimals from a hundred up", () => {
        expect(bareAmount(99.94, "mm", "en")).toBe("99.9");
        expect(bareAmount(140.5, "mm", "en")).toBe("141");
        expect(bareAmount(0.43, "in", "en")).toBe("0.43");
        expect(bareAmount(null, "mm", "en")).toBe("—");
    });
});
