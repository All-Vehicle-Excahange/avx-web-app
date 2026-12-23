import {
  buildSearchLandingSeo,
  buildSearchLandingFaq,
  buildSearchItemListSchema,
  buildCityBuyingNotes,
  buildRelatedInventoryLinks,
  formatInventoryLead,
  MIN_INDEXABLE_LISTINGS,
} from "@/lib/searchLandingSeo";

/** Mirrors place-landing noindex rule in pages/search/[slug].jsx */
function shouldNoindexPlaceLanding({
  isHub,
  totalCount,
  hasPlaceIntent,
  hasBrandOrModelIntent,
}) {
  return (
    !isHub &&
    (totalCount < MIN_INDEXABLE_LISTINGS ||
      (hasPlaceIntent && totalCount < 1) ||
      (hasPlaceIntent &&
        hasBrandOrModelIntent &&
        totalCount < MIN_INDEXABLE_LISTINGS))
  );
}

describe("formatInventoryLead", () => {
  test("brand×city lead without Second Hand suffix", () => {
    expect(
      formatInventoryLead({
        count: 11,
        brand: "Toyota",
        place: "Ahmedabad",
      })
    ).toBe("11 Used Toyota Cars in Ahmedabad");
  });

  test("brand-only lead without place", () => {
    expect(
      formatInventoryLead({
        count: 24,
        brand: "Toyota",
      })
    ).toBe("24 Used Toyota Cars");
  });
});

describe("buildSearchLandingSeo brand×city", () => {
  test("includes count lead and starting-from price in description", () => {
    const seo = buildSearchLandingSeo({
      brand: "Toyota",
      city: "Ahmedabad",
      vehicleWord: "Cars",
      totalCount: 11,
      minPrice: 890000,
      sampleVehicles: [
        {
          yearOfMfg: 2021,
          modelName: "Innova Crysta",
          fuelType: "DIESEL",
          price: 1200000,
        },
      ],
    });

    expect(seo.title).toBe("11 Used Toyota Cars in Ahmedabad | Reecomm");
    expect(seo.description.toLowerCase()).toContain("starting from");
    expect(seo.description).toMatch(/11 used toyota cars in ahmedabad/i);
    expect(seo.description.toLowerCase()).toContain("on reecomm");
  });
});

describe("buildSearchLandingSeo brand-only and hub", () => {
  test("brand-only title uses on Reecomm", () => {
    const seo = buildSearchLandingSeo({
      brand: "Toyota",
      vehicleWord: "Cars",
      totalCount: 24,
    });
    expect(seo.title).toBe("24 Used Toyota Cars on Reecomm");
    expect(seo.description.toLowerCase()).toContain("on reecomm");
  });

  test("city-only title uses count and pipe Reecomm", () => {
    const seo = buildSearchLandingSeo({
      city: "Ahmedabad",
      vehicleWord: "Cars",
      totalCount: 40,
    });
    expect(seo.title).toBe("40 Used Cars in Ahmedabad | Reecomm");
  });

  test("hub title uses on Reecomm", () => {
    const seo = buildSearchLandingSeo({
      isHub: true,
      vehicleWord: "Cars",
      totalCount: 120,
    });
    expect(seo.title).toBe("120 Used Cars for Sale on Reecomm");
  });
});

describe("index and city notes", () => {
  test("MIN_INDEXABLE_LISTINGS is 1", () => {
    expect(MIN_INDEXABLE_LISTINGS).toBe(1);
  });

  test("Ahmedabad notes are distinct from Palanpur", () => {
    const a = buildCityBuyingNotes("Ahmedabad");
    const p = buildCityBuyingNotes("Palanpur");
    expect(a?.paragraphs?.[0]).toBeTruthy();
    expect(p?.paragraphs?.[0]).toBeTruthy();
    expect(a.paragraphs[0]).not.toEqual(p.paragraphs[0]);
    expect(a.title.toLowerCase()).toContain("ahmedabad");
  });

  test("Chhapi and unknown cities get unique local notes", () => {
    const chhapi = buildCityBuyingNotes("Chhapi");
    expect(chhapi?.title.toLowerCase()).toContain("chhapi");
    expect(chhapi?.paragraphs?.length).toBeGreaterThan(0);

    const generic = buildCityBuyingNotes("Modasa", {
      topModels: ["Swift", "i20"],
    });
    expect(generic?.paragraphs?.[0]).toMatch(/near you in Modasa/i);
    expect(generic?.paragraphs?.[0]).toMatch(/Swift|i20/i);
  });
});

describe("near-you city SEO", () => {
  test("brand×model×city H1 uses near you", () => {
    const seo = buildSearchLandingSeo({
      brand: "Hyundai",
      model: "Creta",
      city: "Ahmedabad",
      vehicleWord: "Cars",
      totalCount: 8,
    });
    expect(seo.h1).toBe("Used Hyundai Creta near you in Ahmedabad");
    expect(seo.description.toLowerCase()).toMatch(/near you/);
  });

  test("city FAQ includes near-me question", () => {
    const { items } = buildSearchLandingFaq({
      brand: "Hyundai",
      model: "Creta",
      city: "Ahmedabad",
      vehicleWord: "Cars",
      totalCount: 5,
    });
    expect(
      items.some((i) => /near me in Ahmedabad/i.test(i.question)),
    ).toBe(true);
  });
});

describe("buildRelatedInventoryLinks", () => {
  test("builds brand city hub and parent links", () => {
    const links = buildRelatedInventoryLinks({
      brand: "Hyundai",
      model: "Creta",
      city: "Ahmedabad",
      currentPath: "/search/buy-used-hyundai-creta-cars-ahmedabad",
      placeLinks: [
        {
          label: "Used Hyundai i20 in Ahmedabad",
          href: "/search/buy-used-hyundai-i20-cars-ahmedabad",
        },
      ],
    });
    const hrefs = links.map((l) => l.href);
    expect(hrefs).toContain("/search/buy-used-cars-ahmedabad");
    expect(hrefs).toContain("/search/buy-used-hyundai-cars-ahmedabad");
    expect(hrefs).toContain("/search/buy-used-hyundai-creta-cars");
    expect(hrefs).toContain("/search/buy-used-hyundai-i20-cars-ahmedabad");
    expect(hrefs).not.toContain(
      "/search/buy-used-hyundai-creta-cars-ahmedabad",
    );
  });
});

describe("buildSearchItemListSchema images", () => {
  test("rewrites S3 thumbnail to CDN for ItemList image", () => {
    const schema = buildSearchItemListSchema({
      title: "Used Toyota Cars",
      canonical: "https://www.reecomm.com/search/buy-used-toyota-cars-ahmedabad",
      totalCount: 2,
      vehicles: [
        {
          id: "abc",
          slug: "buy-used-toyota-fortuner-2025-cars-ahmedabad",
          yearOfMfg: 2025,
          makerName: "Toyota",
          modelName: "Fortuner",
          price: 3790000,
          thumbnailUrl:
            "https://my-avx-bucket.s3.ap-south-1.amazonaws.com/vehicle-image/abc/cover.jpg",
        },
      ],
    });

    const image = schema.itemListElement[0]?.item?.image;
    expect(image).toContain("image.reecomm.com");
    expect(image).toContain("vehicle-image/abc/cover.jpg");
    expect(image).not.toContain("s3.ap-south-1.amazonaws.com");
  });
});

describe("place-landing noindex (geo-honest hubs)", () => {
  test("indexes stocked brand×city (≥ MIN_INDEXABLE)", () => {
    expect(
      shouldNoindexPlaceLanding({
        isHub: false,
        totalCount: 3,
        hasPlaceIntent: true,
        hasBrandOrModelIntent: true,
      })
    ).toBe(false);
  });

  test("noindexes empty city×brand (no state-widen SEO)", () => {
    expect(
      shouldNoindexPlaceLanding({
        isHub: false,
        totalCount: 0,
        hasPlaceIntent: true,
        hasBrandOrModelIntent: true,
      })
    ).toBe(true);
  });

  test("indexes city×brand pages with at least 1 car", () => {
    expect(
      shouldNoindexPlaceLanding({
        isHub: false,
        totalCount: 1,
        hasPlaceIntent: true,
        hasBrandOrModelIntent: true,
      })
    ).toBe(false);
  });

  test("national hub stays indexable even when not place intent", () => {
    expect(
      shouldNoindexPlaceLanding({
        isHub: true,
        totalCount: 0,
        hasPlaceIntent: false,
        hasBrandOrModelIntent: true,
      })
    ).toBe(false);
  });
});
