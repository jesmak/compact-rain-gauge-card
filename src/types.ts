import type { ActionConfig, LovelaceCardConfig } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { LAYOUTS } from "./size";
import type { Layout } from "./size";

export interface ActionsConfig {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
}

export interface CompactRainGaugeCardConfig extends LovelaceCardConfig, ActionsConfig {
    /** The rain so far, usually today's: the drop fills with it. */
    entity: string;
    /** How hard it is raining now, shown under the total. */
    hourly_rate_entity?: string;
    /** How the card is laid out: the drop beside labelled figures, a small drop on one row, or the drop above the figures. */
    layout?: Layout;
    /** The rain that fills the drop, in the sensor's unit. */
    max_level?: number;
    border_colour?: string;
    fill_drop_colour?: string;
    /** For a sensor without a unit: read its value as inches. A sensor with a unit says which it is. */
    is_imperial?: boolean;

    show_header?: boolean;
    /** The header's title. Left out, it is the card's own, and blank, there is none. */
    title?: string;
    /** The header's icon. Left out, there is none. */
    icon?: string;
    /** Moves the drop's surface and lets drops fall while the rate sensor says it rains. On by default. */
    animate_rain?: boolean;
    /** Marks on the drop at round values. On by default. */
    show_scale?: boolean;
    /** Bars beside the rate that show how hard it rains. On by default. */
    show_intensity?: boolean;
    /** The rain of yesterday, and of the last 7 and 30 days. Off by default. */
    show_totals?: boolean;
    /** The rain day by day, as bars, over `daily_chart_days` days. Off by default. */
    show_daily_chart?: boolean;
    daily_chart_days?: number;
    /** The chart's height in a sections view's rows: 0.5, 1, 2 or 3. */
    daily_chart_rows?: number;
    /** The chart's height in pixels instead, for a dashboard fitted by the pixel. In YAML only. */
    daily_chart_height?: number;
    /** The rain rate over the last `rate_chart_hours` hours, as a line. Off by default. */
    show_rate_chart?: boolean;
    rate_chart_hours?: number;
    rate_chart_rows?: number;
    rate_chart_height?: number;
}

/** The options' defaults, which the card and the editor both go by. */
export const DEFAULTS = {
    show_header: false,
    animate_rain: true,
    show_scale: true,
    show_intensity: true,
    show_totals: false,
    show_daily_chart: false,
    daily_chart_days: 14,
    daily_chart_rows: 1,
    show_rate_chart: false,
    rate_chart_hours: 24,
    rate_chart_rows: 1,
    is_imperial: false,
} as const;

/** The rows a chart can have. */
export const CHART_ROWS = [0.5, 1, 2, 3];

/**
 * Refuses an option whose value the card can't use, so that a mistyped one can't quietly mean the default. `max_level`
 * must be above zero, except in the editor, since typing 0.5 passes through zero. The charts' lengths are kept in
 * their range by the card.
 */
export function checkOptions(config: CompactRainGaugeCardConfig, editing = false): void {
    const refuse = (key: string): never => {
        throw new Error(translate(browserLanguage(), `common.invalid_${key}`));
    };
    const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
    if (config.layout != null && !LAYOUTS.includes(config.layout)) {
        refuse("layout");
    }
    const level: unknown = config.max_level;
    if (level != null && !(isNumber(level) && (editing || level > 0))) {
        refuse("max_level");
    }
    for (const key of ["daily_chart_days", "rate_chart_hours"] as const) {
        const value: unknown = config[key];
        if (value != null && !isNumber(value)) {
            refuse(key);
        }
    }
    for (const key of ["daily_chart_rows", "rate_chart_rows"] as const) {
        const value: unknown = config[key];
        if (value != null && !CHART_ROWS.includes(value as number)) {
            refuse("chart_rows");
        }
    }
    for (const key of ["daily_chart_height", "rate_chart_height"] as const) {
        const value: unknown = config[key];
        if (value != null && !(isNumber(value) && value > 0)) {
            refuse("chart_height");
        }
    }
}

/** The card's layout, the normal one when none is given. */
export function layoutOf(config: CompactRainGaugeCardConfig): Layout {
    return config.layout ?? "normal";
}

/** An option's value, or its default. */
export function option<K extends keyof typeof DEFAULTS>(
    config: CompactRainGaugeCardConfig,
    key: K,
): (typeof DEFAULTS)[K] extends boolean ? boolean : number {
    const value = config[key];
    return (value ?? DEFAULTS[key]) as never;
}
