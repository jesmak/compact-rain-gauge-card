import { describe, expect, it } from "vitest";

import { heightOf, rowsOf } from "../src/size";
import type { ChartSize } from "../src/size";

const rows = (charts: ChartSize[]) => rowsOf({ layout: "normal", header: false, totals: false, charts });

describe("the card's rows", () => {
    it("let two charts of half a row share one, and round a lone half up", () => {
        expect(rows([{ rows: 0.5 }, { rows: 0.5 }])).toBe(3);
        expect(rows([{ rows: 0.5 }])).toBe(3);
        expect(rows([{ rows: 0.5 }, { rows: 1 }])).toBe(4);
    });

    it("count a chart in pixels with the gap above it", () => {
        expect(rows([{ rows: 1, pixels: 54 }])).toBe(3);
        expect(rows([{ rows: 1, pixels: 55 }])).toBe(4);
    });

    it("are 56 px high with 8 px between them", () => {
        expect(heightOf(1)).toBe(56);
        expect(heightOf(5)).toBe(312);
    });
});
