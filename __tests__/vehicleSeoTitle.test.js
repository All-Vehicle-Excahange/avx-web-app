import {
  generateDynamicPageTitle,
  generateDynamicMetaDescription,
} from "@/lib/helper";

describe("vehicle SEO title / description fuel dedupe", () => {
  test("title collapses duplicate fuel token in model name", () => {
    const title = generateDynamicPageTitle({
      yearOfMfg: 2016,
      makerName: "Hyundai",
      modelName: "Creta SX 1.6 DIESEL",
      fuelType: "DIESEL",
      cityName: "Palanpur",
    });
    expect(title).toBe("Used 2016 Hyundai Creta SX 1.6 DIESEL for Sale in Palanpur | Reecomm");
    expect(title.match(/DIESEL/gi) || []).toHaveLength(1);
  });

  test("meta description does not append fuel when name already has it", () => {
    const desc = generateDynamicMetaDescription({
      yearOfMfg: 2016,
      makerName: "Hyundai",
      modelName: "Creta",
      variantName: "SX 1.6 DIESEL",
      fuelType: "DIESEL",
      transmissionType: "MANUAL",
      kmDriven: 75000,
      ownership: 1,
      price: 641000,
      cityName: "Palanpur",
    });
    expect((desc.match(/DIESEL/gi) || []).length).toBe(1);
    expect(desc).toMatch(/Palanpur/i);
  });
});
