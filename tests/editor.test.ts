import { beforeEach, describe, expect, it } from "vitest";

import { formData } from "../src/editor";
import type { CompactRainGaugeCardEditor } from "../src/editor";
import type { HomeAssistant } from "../src/hass";
import type { CompactRainGaugeCardConfig } from "../src/types";

const hass: HomeAssistant = { locale: { language: "fi" }, states: {} };

async function editor(config: Partial<CompactRainGaugeCardConfig> = {}): Promise<CompactRainGaugeCardEditor> {
    const element = document.createElement("compact-rain-gauge-card-editor") as CompactRainGaugeCardEditor;
    element.setConfig({ type: "custom:compact-rain-gauge-card", entity: "sensor.rain", ...config } as never);
    element.hass = hass;
    document.body.append(element);
    await element.updateComplete;
    return element;
}

type Form = HTMLElement & {
    schema: Array<Record<string, unknown>>;
    computeLabel: (entry: { name: string }) => string;
    computeHelper: (entry: { name: string }) => string | undefined;
};

function form(element: CompactRainGaugeCardEditor): Form {
    const found = element.shadowRoot?.querySelector("ha-form");
    if (!found) {
        throw new Error("the editor rendered no form");
    }
    return found as Form;
}

function names(schema: Array<Record<string, unknown>>): string[] {
    return schema.flatMap((entry) =>
        Array.isArray(entry.schema) ? names(entry.schema as Array<Record<string, unknown>>) : [String(entry.name)],
    );
}

beforeEach(() => {
    document.body.innerHTML = "";
});

describe("the editor", () => {
    it("builds its form again for a new configuration or language, and not for a state change", async () => {
        const element = await editor();
        const first = form(element).schema;
        const layouts = () => JSON.stringify(form(element).schema.find((entry) => entry.name === "layout"));
        const finnish = layouts();
        element.hass = { ...hass, states: { "sensor.rain": { entity_id: "sensor.rain", state: "1", last_changed: "", attributes: {} } } };
        await element.updateComplete;
        expect(form(element).schema).toBe(first);
        element.setConfig({ type: "custom:compact-rain-gauge-card", entity: "sensor.rain", show_header: true } as never);
        await element.updateComplete;
        expect(names(form(element).schema)).toContain("title");
        element.hass = { ...hass, locale: { language: "en" } };
        await element.updateComplete;
        expect(layouts()).not.toBe(finnish);
    });

    it("offers every option in the order the card is read, in the viewer's language", async () => {
        const found = form(
            await editor({ show_header: true, hourly_rate_entity: "sensor.rate", show_daily_chart: true, show_rate_chart: true }),
        );
        expect(names(found.schema)).toEqual([
            "layout",
            "show_header",
            "title",
            "icon",
            "entity",
            "hourly_rate_entity",
            "is_imperial",
            "max_level",
            "shown",
            "daily_chart_days",
            "daily_chart_rows",
            "rate_chart_hours",
            "rate_chart_rows",
            "animate_rain",
            "fill_drop_colour",
            "border_colour",
            "tap_action",
            "hold_action",
            "double_tap_action",
        ]);
        expect(found.computeLabel({ name: "entity" })).toBe("Sademäärän anturi");
        expect(found.computeHelper({ name: "max_level" })).toContain("20 mm");
        expect(found.computeHelper({ name: "title" })).toContain("näytetään Sademäärä.");
        expect(found.computeHelper({ name: "fill_drop_colour" })).toBeUndefined();
    });

    it("turns the ticks into the card's options, and keeps a part it can't offer as it was", async () => {
        const changed = async (config: Partial<CompactRainGaugeCardConfig>, shown: string[]) => {
            const element = await editor(config);
            let result: CompactRainGaugeCardConfig | undefined;
            element.addEventListener("config-changed", (event) => {
                result = (event as CustomEvent<{ config: CompactRainGaugeCardConfig }>).detail.config;
            });
            const value = { ...formData({ type: "custom:compact-rain-gauge-card", entity: "sensor.rain", ...config }), shown };
            form(element).dispatchEvent(new CustomEvent("value-changed", { detail: { value } }));
            return result;
        };
        const base = { type: "custom:compact-rain-gauge-card", entity: "sensor.rain" };
        expect(await changed({}, ["show_totals"])).toEqual({ ...base, show_scale: false, show_totals: true });
        // Without a rate sensor there is no tick for its chart.
        expect(await changed({ show_rate_chart: true }, ["show_scale"])).toEqual({ ...base, show_rate_chart: true });
    });

    it("leaves defaults and emptied options out of the configuration", async () => {
        const element = await editor({});
        const changes: CompactRainGaugeCardConfig[] = [];
        element.addEventListener("config-changed", (event) => {
            changes.push((event as CustomEvent<{ config: CompactRainGaugeCardConfig }>).detail.config);
        });
        form(element).dispatchEvent(
            new CustomEvent("value-changed", {
                detail: {
                    value: {
                        ...formData({ type: "custom:compact-rain-gauge-card", entity: "sensor.rain" } as never),
                        icon: "",
                        shown: ["show_scale", "show_daily_chart"],
                    },
                },
            }),
        );
        expect(changes).toEqual([{ type: "custom:compact-rain-gauge-card", entity: "sensor.rain", show_daily_chart: true }]);
    });
});
