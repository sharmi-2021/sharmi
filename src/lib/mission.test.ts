import { describe, expect, it } from "vitest";
import { DEFAULT_MISSION, featureMissionPhoto } from "./mission";

describe("mission photo featuring", () => {
  it("features the chosen custom photo without featuring others", () => {
    const mission = { ...DEFAULT_MISSION, photos: [{ path: "elder.jpg", title: "Elder care", featured: true }, { path: "meals.jpg", title: "Meals", featured: false }] };
    const result = featureMissionPhoto(mission, "meals.jpg");
    expect(result.photos.map(p => p.featured)).toEqual([false, true]);
    expect(result.photos[1]?.path).toBe("meals.jpg");
  });
});