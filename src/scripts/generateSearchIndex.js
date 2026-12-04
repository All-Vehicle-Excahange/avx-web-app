const fs = require('fs');
const path = require('path');

const SITEMAP_URL = process.env.SITEMAP_URL || 'https://www.reecomm.com/sitemap.xml';
const API_BASE_URL =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'https://api.reecomm.online/api/v1/website';
const PUBLIC_DIR = path.join(process.cwd(), 'public');
const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const OUTPUT_FILE = path.join(PUBLIC_DIR, 'search_index.json');

function normalizeApiBase(url) {
  const clean = String(url || '').replace(/\/$/, '');
  if (clean.endsWith('/api/v1/website')) return clean;
  return `${clean}/api/v1/website`;
}

// List of known car & bike makers for accurate brand & model extraction
const KNOWN_MAKERS = [
  'ashok leyland', 'aston martin', 'audi', 'bentley', 'bmw', 'bugatti', 'chevrolet',
  'datsun', 'ferrari', 'fiat', 'force motors', 'ford', 'hindustan motors', 'honda',
  'hyundai', 'icml', 'jaguar', 'lamborghini', 'land rover', 'mahindra', 'maruti suzuki',
  'maserati', 'maybach', 'mercedes benz', 'mitsubishi', 'nissan', 'porsche', 'premier',
  'renault', 'rolls royce', 'san', 'skoda', 'ssangyong', 'tata', 'toyota', 'volkswagen',
  'volvo', 'opel', 'daewoo', 'jeep', 'isuzu', 'dc', 'subaru', 'chrysler', 'mg', 'kia',
  'bajaj', 'eicher', 'cadillac', 'citroen', 'byd', 'hero', 'tvs', 'royal enfield', 'yamaha', 'ola', 'suzuki', 'ktm', 'ather'
].sort((a, b) => b.length - a.length); // sort longest first for exact matching

/**
 * Format string into Title Case
 */
function toTitleCase(str) {
  if (!str) return '';
  return str
    .replace(/-/g, ' ')
    .replace(/_/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Parse a URL path and extract search index item if it represents a search page or consultant.
 * Excludes generic static pages (terms, privacy, login, etc.).
 */
function parseUrlPath(urlStr) {
  let pathname = '';
  try {
    const parsedUrl = new URL(urlStr.startsWith('http') ? urlStr : `https://www.reecomm.com${urlStr}`);
    pathname = parsedUrl.pathname;
  } catch (e) {
    pathname = urlStr;
  }

  const cleanPath = pathname.replace(/^\/+|\/+$/g, '');
  if (!cleanPath) return null;

  const parts = cleanPath.split('/').filter(Boolean);

  // 1. Consultant / Storefront Pages — skip URL-only rows (API supplies titles)
  if ((parts[0] === 'auto-consultant' || parts[0] === 'storefront') && parts[1]) {
    return null;
  }

  // 2. Used Vehicle Filters: /used-cars/{maker}/{model}/{city}
  if (parts[0] === 'used-cars') {
    const maker = parts[1] ? toTitleCase(parts[1]) : null;
    const model = parts[2] ? toTitleCase(parts[2]) : null;
    const city = parts[3] ? toTitleCase(parts[3]) : null;

    let title = 'Used Cars';
    if (maker) title = `${maker} Cars`;
    if (model) title = `${maker} ${model}`;
    if (city) title += ` in ${city}`;

    const keywords = [maker, model, city, 'used car', 'four wheeler'].filter(Boolean).map(s => s.toLowerCase());

    const params = {
      vehicleType: 'FOUR_WHEELER'
    };
    if (maker) params.makerName = maker;
    if (model) params.modelName = model;
    if (city) params.city = city;

    return {
      id: `filter_${parts.join('_')}`,
      title: title,
      keywords: keywords,
      type: 'vehicle_filter',
      params: params
    };
  }

  // 3. Category / Search Landing Pages: /search/buy-used-... or /buy-used-...
  if (parts[0] === 'search' || parts[0].startsWith('buy-used-')) {
    const searchSlug = parts[0] === 'search' && parts[1] ? parts[1] : parts[0];

    const isTwoWheeler = searchSlug.includes('two-wheelers');
    const vehicleType = isTwoWheeler ? 'TWO_WHEELER' : 'FOUR_WHEELER';

    let title = isTwoWheeler ? 'Used Two-Wheelers' : 'Used Cars';
    const keywords = [isTwoWheeler ? 'two wheeler' : 'used car', isTwoWheeler ? 'bike' : 'car'];
    const params = { vehicleType };

    // Price filters
    if (searchSlug.includes('under-3-lakhs')) {
      params.maxPrice = 300000;
      title = `${isTwoWheeler ? 'Bikes' : 'Cars'} Under ₹3 Lakhs`;
      keywords.push('budget', 'under 3 lakh');
    } else if (searchSlug.includes('under-5-lakhs')) {
      params.maxPrice = 500000;
      title = `${isTwoWheeler ? 'Bikes' : 'Cars'} Under ₹5 Lakhs`;
      keywords.push('budget', 'under 5 lakh');
    } else if (searchSlug.includes('under-10-lakhs')) {
      params.maxPrice = 1000000;
      title = `${isTwoWheeler ? 'Bikes' : 'Cars'} Under ₹10 Lakhs`;
      keywords.push('budget', 'under 10 lakh');
    } else if (searchSlug.includes('under-15-lakhs')) {
      params.maxPrice = 1500000;
      title = `${isTwoWheeler ? 'Bikes' : 'Cars'} Under ₹15 Lakhs`;
      keywords.push('budget', 'under 15 lakh');
    } else if (searchSlug.includes('under-50k')) {
      params.maxPrice = 50000;
      title = 'Bikes Under ₹50,000';
      keywords.push('budget', 'under 50k');
    } else if (searchSlug.includes('under-1-lakh')) {
      params.maxPrice = 100000;
      title = 'Bikes Under ₹1 Lakh';
      keywords.push('budget', 'under 1 lakh');
    } else if (searchSlug.includes('under-2-lakh')) {
      params.maxPrice = 200000;
      title = 'Bikes Under ₹2 Lakhs';
      keywords.push('budget', 'under 2 lakh');
    }

    // Body type / Vehicle sub-type filters
    if (searchSlug.includes('suv')) {
      params.vehicleSubType = 'SUV';
      title = title.replace('Cars', 'SUVs');
      keywords.push('suv');
    } else if (searchSlug.includes('sedan')) {
      params.vehicleSubType = 'SEDAN';
      title = title.replace('Cars', 'Sedans');
      keywords.push('sedan');
    } else if (searchSlug.includes('hatchback')) {
      params.vehicleSubType = 'HATCHBACK';
      title = title.replace('Cars', 'Hatchbacks');
      keywords.push('hatchback');
    } else if (searchSlug.includes('scooter')) {
      params.vehicleSubType = 'SCOOTER';
      title = 'Scooters';
      keywords.push('scooter');
    } else if (searchSlug.includes('sports-bikes')) {
      params.vehicleSubType = 'SPORTS_BIKE';
      title = 'Sports Bikes';
      keywords.push('sports bike');
    } else if (searchSlug.includes('luxury')) {
      params.vehicleSubType = 'LUXURY';
      title = title.replace('Cars', 'Luxury Cars');
      keywords.push('luxury');
    }

    // Fuel type filters
    if (searchSlug.includes('electric')) {
      params.fuelType = 'ELECTRIC';
      keywords.push('electric', 'ev');
    } else if (searchSlug.includes('petrol')) {
      params.fuelType = 'PETROL';
      keywords.push('petrol');
    } else if (searchSlug.includes('diesel')) {
      params.fuelType = 'DIESEL';
      keywords.push('diesel');
    } else if (searchSlug.includes('cng')) {
      params.fuelType = 'CNG';
      keywords.push('cng');
    }

    // Inspection status
    if (searchSlug.includes('inspected') || searchSlug.includes('verified')) {
      params.avxInspected = true;
      title = `Reecomm Inspected ${isTwoWheeler ? 'Two-Wheelers' : 'Cars'}`;
      keywords.push('inspected', 'verified', 'quality checked');
    }

    // Brand and City extraction from buy-used-{brand/model}-cars-{city}
    const matchGeoBrand = searchSlug.match(/^buy-used-(?:(.+)-)?(cars|two-wheelers)(?:-(.+))?$/);
    if (matchGeoBrand) {
      const rawBrandModel = matchGeoBrand[1]
        ? matchGeoBrand[1].replace(/-/g, " ")
        : "";
      const cityOrStateRaw = matchGeoBrand[3];

      if (!rawBrandModel && cityOrStateRaw && !cityOrStateRaw.startsWith("under-")) {
        params.city = toTitleCase(cityOrStateRaw);
        title = `Used ${isTwoWheeler ? "Bikes" : "Cars"} in ${params.city}`;
        keywords.push(cityOrStateRaw.replace(/-/g, " "));
      } else if (rawBrandModel) {
        const matchedMaker = KNOWN_MAKERS.find((m) => rawBrandModel.startsWith(m));

        if (matchedMaker) {
          params.makerName = toTitleCase(matchedMaker);
          const remainingModel = rawBrandModel.slice(matchedMaker.length).trim();
          if (remainingModel) {
            params.modelName = toTitleCase(remainingModel);
          }

          title = `Used ${params.makerName}${params.modelName ? " " + params.modelName : ""} ${isTwoWheeler ? "Two-Wheelers" : "Cars"}`;
          keywords.push(matchedMaker);
          if (params.modelName) keywords.push(params.modelName.toLowerCase());
        } else if (
          !["suv", "sedan", "hatchback", "luxury", "electric", "petrol", "diesel", "cng"].includes(
            matchGeoBrand[1]
          )
        ) {
          params.makerName = toTitleCase(matchGeoBrand[1].replace(/-/g, " "));
          title = `Used ${params.makerName} ${isTwoWheeler ? "Two-Wheelers" : "Cars"}`;
          keywords.push(matchGeoBrand[1].replace(/-/g, " "));
        }

        if (params.makerName && TWO_WHEELER_BRANDS.some(b => b.toLowerCase() === params.makerName.toLowerCase())) {
          params.vehicleType = 'TWO_WHEELER';
          title = title.replace(/\s*Cars\b/g, ' Bikes').replace(/\s*Two-Wheelers\b/g, ' Bikes');
        }

        if (cityOrStateRaw && !cityOrStateRaw.startsWith("under-")) {
          params.city = toTitleCase(cityOrStateRaw);
          title += ` in ${params.city}`;
          keywords.push(cityOrStateRaw.replace(/-/g, " "));
        }
      }
    }

    return {
      id: `filter_${searchSlug.replace(/-/g, '_')}`,
      title: title,
      keywords: Array.from(new Set(keywords.map(k => String(k).toLowerCase()))),
      type: 'vehicle_filter',
      params: { ...params, slug: searchSlug }
    };
  }

  return null;
}

function slugifySegment(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function titleCaseFromSlug(slug) {
  return String(slug || '')
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function shortModelKeywords(modelName) {
  const full = String(modelName || '').toLowerCase().trim();
  if (!full) return [];
  const words = full.split(/\s+/).filter(Boolean);
  const out = new Set([full, words[0]].filter(Boolean));
  if (full.includes('santro')) {
    out.add('santro');
    out.add('used santro');
  }
  if (full.includes('creta')) {
    out.add('creta');
    out.add('creata');
    out.add('create');
    out.add('used creta');
  }
  return Array.from(out);
}

function pushFilterItem(items, seen, { slug, title, keywords, params, inventoryBacked = false }) {
  if (!slug || seen.has(slug)) return;
  seen.add(slug);
  items.push({
    id: `filter_${slug.replace(/-/g, '_')}`,
    title,
    keywords: Array.from(new Set((keywords || []).map((k) => String(k).toLowerCase()).filter(Boolean))),
    type: 'vehicle_filter',
    params: {
      ...params,
      slug,
      ...(inventoryBacked ? { inventoryBacked: true } : {}),
    },
  });
}

/** Minimum listing hits before a GEO combo enters the sitemap allowlist. */
const MIN_SITEMAP_LISTINGS = 3;

/** City hubs always keep sitemap entries even if temporarily thin. */
const ALWAYS_ON_CITY_SLUGS = new Set(["ahmedabad", "palanpur"]);

const FOCUS_CITIES = [
  'Ahmedabad', 'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata',
  'Pune', 'Jaipur', 'Surat', 'Rajkot', 'Vadodara', 'Palanpur', 'Lucknow', 'Indore',
  'Chandigarh', 'Gandhinagar', 'Visnagar', 'Kanodar', 'Siddhpur', 'Mehsana',
  'Chhota Udepur', 'Nashik', 'Bhopal', 'Patna', 'Ludhiana', 'Nagpur', 'Coimbatore',
  'Latur', 'Hansi', 'Agra', 'Himatnagar', 'Unjha', 'Tharad', 'Chhapi',
];

const FOCUS_STATES = [
  'Maharashtra', 'Karnataka', 'Telangana', 'Gujarat', 'Tamil Nadu', 'West Bengal',
  'Punjab', 'Rajasthan', 'Uttar Pradesh', 'Haryana', 'Madhya Pradesh',
  'Andhra Pradesh', 'Kerala', 'Bihar',
];

const ALL_CAR_BRANDS = [
  'Ashok Leyland', 'Aston Martin', 'Audi', 'Bentley', 'BMW', 'Bugatti', 'Chevrolet',
  'Datsun', 'Ferrari', 'Fiat', 'Force Motors', 'Ford', 'Hindustan Motors', 'Honda',
  'Hyundai', 'ICML', 'Jaguar', 'Lamborghini', 'Land Rover', 'Mahindra', 'Maruti Suzuki',
  'Maserati', 'Maybach', 'Mercedes Benz', 'Mitsubishi', 'Nissan', 'Porsche', 'Premier',
  'Renault', 'Rolls Royce', 'Skoda', 'Ssangyong', 'Tata', 'Toyota', 'Volkswagen',
  'Volvo', 'Opel', 'Jeep', 'ISUZU', 'MG', 'Kia', 'Citroen', 'BYD',
];

const TWO_WHEELER_BRANDS = [
  'Hero', 'TVS', 'Bajaj', 'Royal Enfield', 'Yamaha', 'Ola', 'Honda', 'Suzuki', 'KTM', 'Ather',
];

const POPULAR_CAR_MODELS = [
  { brand: 'Hyundai', model: 'Grand i10', brandSlug: 'hyundai', modelSlug: 'grand-i10' },
  { brand: 'Hyundai', model: 'Creta', brandSlug: 'hyundai', modelSlug: 'creta' },
  { brand: 'Hyundai', model: 'i20', brandSlug: 'hyundai', modelSlug: 'i20' },
  { brand: 'Hyundai', model: 'Verna', brandSlug: 'hyundai', modelSlug: 'verna' },
  { brand: 'Hyundai', model: 'Santro Xing', brandSlug: 'hyundai', modelSlug: 'santro-xing' },
  { brand: 'Maruti Suzuki', model: 'Swift', brandSlug: 'maruti-suzuki', modelSlug: 'swift' },
  { brand: 'Maruti Suzuki', model: 'Baleno', brandSlug: 'maruti-suzuki', modelSlug: 'baleno' },
  { brand: 'Maruti Suzuki', model: 'Wagon R', brandSlug: 'maruti-suzuki', modelSlug: 'wagon-r' },
  { brand: 'Maruti Suzuki', model: 'Brezza', brandSlug: 'maruti-suzuki', modelSlug: 'brezza' },
  { brand: 'Mahindra', model: 'Thar', brandSlug: 'mahindra', modelSlug: 'thar' },
  { brand: 'Mahindra', model: 'Scorpio', brandSlug: 'mahindra', modelSlug: 'scorpio' },
  { brand: 'Tata', model: 'Nexon', brandSlug: 'tata', modelSlug: 'nexon' },
  { brand: 'Tata', model: 'Punch', brandSlug: 'tata', modelSlug: 'punch' },
  { brand: 'Toyota', model: 'Fortuner', brandSlug: 'toyota', modelSlug: 'fortuner' },
  { brand: 'Toyota', model: 'Innova', brandSlug: 'toyota', modelSlug: 'innova' },
  { brand: 'Ford', model: 'Ecosport', brandSlug: 'ford', modelSlug: 'ecosport' },
  { brand: 'Honda', model: 'City', brandSlug: 'honda', modelSlug: 'city' },
  { brand: 'Honda', model: 'Amaze', brandSlug: 'honda', modelSlug: 'amaze' },
  { brand: 'Kia', model: 'Seltos', brandSlug: 'kia', modelSlug: 'seltos' },
  { brand: 'Kia', model: 'Sonet', brandSlug: 'kia', modelSlug: 'sonet' },
];

const POPULAR_BIKE_MODELS = [
  { brand: 'Honda', model: 'Activa', brandSlug: 'honda', modelSlug: 'activa' },
  { brand: 'Honda', model: 'Shine', brandSlug: 'honda', modelSlug: 'shine' },
  { brand: 'Honda', model: 'CB Shine 125', brandSlug: 'honda', modelSlug: 'cb-shine-125' },
  { brand: 'Honda', model: 'SP 125', brandSlug: 'honda', modelSlug: 'sp125' },
  { brand: 'Honda', model: 'Dio', brandSlug: 'honda', modelSlug: 'dio-110' },
  { brand: 'Honda', model: 'Unicorn', brandSlug: 'honda', modelSlug: 'unicorn-160' },
  { brand: 'Hero', model: 'Splendor', brandSlug: 'hero', modelSlug: 'splendor' },
  { brand: 'Hero', model: 'HF Deluxe', brandSlug: 'hero', modelSlug: 'hf-deluxe' },
  { brand: 'Hero', model: 'Passion', brandSlug: 'hero', modelSlug: 'passion' },
  { brand: 'Hero', model: 'Glamour', brandSlug: 'hero', modelSlug: 'glamour' },
  { brand: 'TVS', model: 'Jupiter', brandSlug: 'tvs', modelSlug: 'jupiter' },
  { brand: 'TVS', model: 'Apache', brandSlug: 'tvs', modelSlug: 'apache' },
  { brand: 'TVS', model: 'Ntorq', brandSlug: 'tvs', modelSlug: 'ntorq' },
  { brand: 'TVS', model: 'Raider', brandSlug: 'tvs', modelSlug: 'raider' },
  { brand: 'Bajaj', model: 'Pulsar', brandSlug: 'bajaj', modelSlug: 'pulsar' },
  { brand: 'Bajaj', model: 'Platina', brandSlug: 'bajaj', modelSlug: 'platina' },
  { brand: 'Bajaj', model: 'Avenger', brandSlug: 'bajaj', modelSlug: 'avenger' },
  { brand: 'Royal Enfield', model: 'Classic 350', brandSlug: 'royal-enfield', modelSlug: 'classic-350' },
  { brand: 'Royal Enfield', model: 'Bullet', brandSlug: 'royal-enfield', modelSlug: 'bullet' },
  { brand: 'Royal Enfield', model: 'Hunter 350', brandSlug: 'royal-enfield', modelSlug: 'hunter-350' },
  { brand: 'Royal Enfield', model: 'Himalayan', brandSlug: 'royal-enfield', modelSlug: 'himalayan' },
  { brand: 'Yamaha', model: 'R15', brandSlug: 'yamaha', modelSlug: 'r15' },
  { brand: 'Yamaha', model: 'MT 15', brandSlug: 'yamaha', modelSlug: 'mt-15' },
  { brand: 'Yamaha', model: 'FZ', brandSlug: 'yamaha', modelSlug: 'fz' },
  { brand: 'KTM', model: 'Duke 200', brandSlug: 'ktm', modelSlug: 'duke-200' },
  { brand: 'KTM', model: 'Duke 390', brandSlug: 'ktm', modelSlug: 'duke-390' },
  { brand: 'Suzuki', model: 'Access', brandSlug: 'suzuki', modelSlug: 'access' },
  { brand: 'Suzuki', model: 'Burgman Street', brandSlug: 'suzuki', modelSlug: 'burgman-street-125' },
  { brand: 'Suzuki', model: 'Gixxer', brandSlug: 'suzuki', modelSlug: 'gixxer' },
  { brand: 'Ather', model: '450X', brandSlug: 'ather', modelSlug: '450x' },
  { brand: 'OLA', model: 'S1 Pro', brandSlug: 'ola', modelSlug: 's1-pro' },
  { brand: 'Triumph', model: 'Speed 400', brandSlug: 'triumph', modelSlug: 'speed-400' },
];

/**
 * Generate Brand + Location & Brand + Model + Location combinations (cars + bikes separate).
 */
function generateBrandLocationCombinations() {
  const items = [];
  const seen = new Set();

  for (const brand of ALL_CAR_BRANDS) {
    const brandSlug = slugifySegment(brand);
    const brandLower = brand.toLowerCase();

    pushFilterItem(items, seen, {
      slug: `buy-used-${brandSlug}-cars`,
      title: `Used ${brand} Cars`,
      keywords: [
        brandLower, 'used car', `used ${brandLower}`, `used ${brandLower} cars`,
      ],
      params: { makerName: brand, vehicleType: 'FOUR_WHEELER' },
    });

    for (const city of FOCUS_CITIES) {
      const citySlug = slugifySegment(city);
      const cityLower = city.toLowerCase();
      pushFilterItem(items, seen, {
        slug: `buy-used-${brandSlug}-cars-${citySlug}`,
        title: `Used ${brand} Cars in ${city}`,
        keywords: [
          brandLower, cityLower, 'used car', 'used cars',
          `used ${brandLower}`,
          `used ${brandLower} cars`,
          `used ${brandLower} in ${cityLower}`,
          `used ${brandLower} cars in ${cityLower}`,
          `${brandLower} in ${cityLower}`,
          `${brandLower} cars in ${cityLower}`,
          `${brandLower} ${cityLower}`,
          `used ${brandLower} near me`,
          `used ${brandLower} near ${cityLower}`,
          `second hand ${brandLower} ${cityLower}`,
          `second hand ${brandLower} in ${cityLower}`,
        ],
        params: { makerName: brand, city, vehicleType: 'FOUR_WHEELER' },
      });
    }

    for (const state of FOCUS_STATES) {
      const stateSlug = slugifySegment(state);
      pushFilterItem(items, seen, {
        slug: `buy-used-${brandSlug}-cars-${stateSlug}`,
        title: `Used ${brand} Cars in ${state}`,
        keywords: [
          brandLower, state.toLowerCase(), 'used car',
          `used ${brandLower} in ${state.toLowerCase()}`,
          `used ${brandLower} cars in ${state.toLowerCase()}`,
        ],
        params: { makerName: brand, state, vehicleType: 'FOUR_WHEELER' },
      });
    }
  }

  // Generic City Landing Pages: Cars & Bikes in each focus city
  for (const city of FOCUS_CITIES) {
    const citySlug = slugifySegment(city);
    const cityLower = city.toLowerCase();
    pushFilterItem(items, seen, {
      slug: `buy-used-cars-${citySlug}`,
      title: `Used Cars in ${city}`,
      keywords: [
        'used car', 'used cars', 'car', 'cars', cityLower,
        `used cars in ${cityLower}`,
        `used car in ${cityLower}`,
        `cars in ${cityLower}`,
        `cars near ${cityLower}`,
        `used cars near ${cityLower}`,
        `second hand cars ${cityLower}`,
        `second hand cars in ${cityLower}`,
      ],
      params: { city, vehicleType: 'FOUR_WHEELER' },
    });

    pushFilterItem(items, seen, {
      slug: `buy-used-two-wheelers-${citySlug}`,
      title: `Used Bikes in ${city}`,
      keywords: [
        'used bike', 'used bikes', 'bike', 'bikes', 'two wheeler', cityLower,
        `used bikes in ${cityLower}`,
        `used bike in ${cityLower}`,
        `bikes in ${cityLower}`,
        `bikes near ${cityLower}`,
        `used bikes near ${cityLower}`,
        `second hand bikes ${cityLower}`,
        `second hand bikes in ${cityLower}`,
      ],
      params: { city, vehicleType: 'TWO_WHEELER' },
    });
  }

  for (const brand of TWO_WHEELER_BRANDS) {
    const brandSlug = slugifySegment(brand);
    const brandLower = brand.toLowerCase();
    pushFilterItem(items, seen, {
      slug: `buy-used-${brandSlug}-two-wheelers`,
      title: `Used ${brand} Bikes`,
      keywords: [brandLower, 'used bike', 'used bikes', `used ${brandLower}`, `used ${brandLower} bikes`],
      params: { makerName: brand, vehicleType: 'TWO_WHEELER' },
    });
    for (const city of FOCUS_CITIES) {
      const citySlug = slugifySegment(city);
      const cityLower = city.toLowerCase();
      pushFilterItem(items, seen, {
        slug: `buy-used-${brandSlug}-two-wheelers-${citySlug}`,
        title: `Used ${brand} Bikes in ${city}`,
        keywords: [
          brandLower, cityLower, 'used bike', 'used bikes',
          `used ${brandLower}`,
          `used ${brandLower} bikes`,
          `used ${brandLower} in ${cityLower}`,
          `used ${brandLower} bikes in ${cityLower}`,
          `${brandLower} in ${cityLower}`,
          `${brandLower} bikes in ${cityLower}`,
          `${brandLower} ${cityLower}`,
          `used ${brandLower} near me`,
          `used ${brandLower} near ${cityLower}`,
          `second hand ${brandLower} ${cityLower}`,
          `second hand ${brandLower} in ${cityLower}`,
        ],
        params: { makerName: brand, city, vehicleType: 'TWO_WHEELER' },
      });
    }
    for (const state of FOCUS_STATES) {
      const stateSlug = slugifySegment(state);
      pushFilterItem(items, seen, {
        slug: `buy-used-${brandSlug}-two-wheelers-${stateSlug}`,
        title: `Used ${brand} Bikes in ${state}`,
        keywords: [
          brandLower, state.toLowerCase(), 'used bike',
          `used ${brandLower} in ${state.toLowerCase()}`,
        ],
        params: { makerName: brand, state, vehicleType: 'TWO_WHEELER' },
      });
    }
  }

  for (const { brand, model, brandSlug, modelSlug } of POPULAR_CAR_MODELS) {
    pushFilterItem(items, seen, {
      slug: `buy-used-${brandSlug}-${modelSlug}-cars`,
      title: `Used ${brand} ${model} Cars`,
      keywords: [
        brand.toLowerCase(), model.toLowerCase(), 'used car',
        `used ${brand.toLowerCase()} ${model.toLowerCase()}`,
        ...shortModelKeywords(model),
      ],
      params: { makerName: brand, modelName: model, vehicleType: 'FOUR_WHEELER' },
    });

    for (const city of FOCUS_CITIES) {
      const citySlug = slugifySegment(city);
      const cityLower = city.toLowerCase();
      const brandLower = brand.toLowerCase();
      const modelLower = model.toLowerCase();
      pushFilterItem(items, seen, {
        slug: `buy-used-${brandSlug}-${modelSlug}-cars-${citySlug}`,
        title: `Used ${brand} ${model} Cars in ${city}`,
        keywords: [
          brandLower,
          modelLower,
          cityLower,
          `used ${brandLower} ${modelLower}`,
          `used ${modelLower}`,
          `used ${modelLower} in ${cityLower}`,
          `used ${brandLower} ${modelLower} in ${cityLower}`,
          `${modelLower} in ${cityLower}`,
          `${brandLower} ${modelLower} in ${cityLower}`,
          `${modelLower} ${cityLower}`,
          `used ${modelLower} near me`,
          `used ${brandLower} near ${cityLower}`,
          `used ${brandLower} ${modelLower} near me`,
          `second hand ${modelLower} ${cityLower}`,
          `second hand ${modelLower} in ${cityLower}`,
          ...shortModelKeywords(model),
          ...shortModelKeywords(model).map((k) => `${k} near me`),
          ...shortModelKeywords(model).map((k) => `${k} in ${cityLower}`),
        ],
        params: {
          makerName: brand,
          modelName: model,
          city,
          vehicleType: 'FOUR_WHEELER',
        },
      });
    }
  }

  for (const { brand, model, brandSlug, modelSlug } of POPULAR_BIKE_MODELS) {
    pushFilterItem(items, seen, {
      slug: `buy-used-${brandSlug}-${modelSlug}-two-wheelers`,
      title: `Used ${brand} ${model} Bikes`,
      keywords: [
        brand.toLowerCase(), model.toLowerCase(), 'used bike', 'used bikes',
        `used ${brand.toLowerCase()} ${model.toLowerCase()}`,
        ...shortModelKeywords(model),
      ],
      params: { makerName: brand, modelName: model, vehicleType: 'TWO_WHEELER' },
    });

    for (const city of FOCUS_CITIES) {
      const citySlug = slugifySegment(city);
      const cityLower = city.toLowerCase();
      const brandLower = brand.toLowerCase();
      const modelLower = model.toLowerCase();
      pushFilterItem(items, seen, {
        slug: `buy-used-${brandSlug}-${modelSlug}-two-wheelers-${citySlug}`,
        title: `Used ${brand} ${model} Bikes in ${city}`,
        keywords: [
          brandLower,
          modelLower,
          cityLower,
          'used bike',
          'used bikes',
          `used ${modelLower}`,
          `used ${modelLower} in ${cityLower}`,
          `used ${brandLower} ${modelLower} in ${cityLower}`,
          `second hand ${modelLower} ${cityLower}`,
          ...shortModelKeywords(model),
        ],
        params: {
          makerName: brand,
          modelName: model,
          city,
          vehicleType: 'TWO_WHEELER',
        },
      });
    }
  }

  return items;
}

/**
 * Inventory-driven landings from live SEO vehicles (exact listing GEO).
 */
async function fetchInventoryLandingItems(consultantPlaces = { cities: new Map(), states: new Map() }) {
  const items = [];
  const seen = new Set();
  /** @type {Map<string, number>} slug → listing hits for popular-link ranking */
  const comboHits = new Map();
  const bump = (slug) => {
    if (!slug) return;
    comboHits.set(slug, (comboHits.get(slug) || 0) + 1);
  };
  try {
    const cleanApiUrl = normalizeApiBase(API_BASE_URL).replace(/\/$/, '');
    const endpoint = `${cleanApiUrl}/homefeed/vehicles/seo`;
    console.log(`[Cron] Fetching inventory landings from ${endpoint}...`);

    let pageNo = 1;
    let totalPages = 1;
    // Paginate until API exhausted; safety ceiling avoids runaway jobs
    const MAX_INVENTORY_PAGES = 500;
    while (pageNo <= totalPages && pageNo <= MAX_INVENTORY_PAGES) {
      const res = await fetch(`${endpoint}?pageNo=${pageNo}&size=100`);
      if (!res.ok) break;
      const data = await res.json();
      const list = data?.data || [];
      totalPages = data?.pageResponse?.totalPages || 1;

      for (const vehicle of list) {
        const brand = (vehicle.makerName || '').trim();
        const model = (vehicle.modelName || '').trim();
        const city = String(vehicle.cityName || vehicle.address?.city || '')
          .split(',')[0]
          .trim();
        const state = String(vehicle.stateName || vehicle.address?.state || '').trim();
        const brandSlug = slugifySegment(brand);
        const modelSlug = slugifySegment(model);
        const citySlug = slugifySegment(city);
        const stateSlug = slugifySegment(state);
        const isTwoWheeler = String(vehicle.vehicleType || '')
          .toUpperCase()
          .includes('TWO');
        const kind = isTwoWheeler ? 'two-wheelers' : 'cars';
        const unit = isTwoWheeler ? 'Bikes' : 'Cars';
        const unitLower = isTwoWheeler ? 'bike' : 'car';
        const vehicleType = isTwoWheeler ? 'TWO_WHEELER' : 'FOUR_WHEELER';
        if (!brandSlug) continue;

        const brandLower = brand.toLowerCase();
        const modelLower = model.toLowerCase();
        const cityLower = city.toLowerCase();
        const stateLower = state.toLowerCase();

        pushFilterItem(items, seen, {
          slug: `buy-used-${brandSlug}-${kind}`,
          title: `Used ${brand} ${unit}`,
          keywords: [
            brandLower, `used ${unitLower}`, `used ${brandLower}`,
            `used ${brandLower} ${unitLower}s`,
          ],
          params: { makerName: brand, vehicleType },
        });

        if (modelSlug) {
          pushFilterItem(items, seen, {
            slug: `buy-used-${brandSlug}-${modelSlug}-${kind}`,
            title: `Used ${brand} ${model} ${unit}`,
            keywords: [
              brandLower, modelLower, `used ${modelLower}`,
              `used ${brandLower} ${modelLower}`,
              ...shortModelKeywords(model),
            ],
            params: { makerName: brand, modelName: model, vehicleType },
          });
        }

        if (citySlug) {
          // City hub for the correct vehicle kind (cars OR bikes)
          bump(
            kind === 'two-wheelers'
              ? `buy-used-two-wheelers-${citySlug}`
              : `buy-used-cars-${citySlug}`,
          );
          // Inventory-backed brand×city always (not only consultant places)
          bump(`buy-used-${brandSlug}-${kind}-${citySlug}`);
          if (consultantPlaces.cities?.has(citySlug)) {
            bump(`buy-used-${brandSlug}-${kind}-${citySlug}`);
          }
          pushFilterItem(items, seen, {
            slug: `buy-used-${brandSlug}-${kind}-${citySlug}`,
            title: `Used ${brand} ${unit} in ${city}`,
            keywords: [
              brandLower, cityLower,
              `used ${brandLower} in ${cityLower}`,
              `used ${brandLower} ${unitLower}s in ${cityLower}`,
              `used ${brandLower} near me`,
              `used ${brandLower} near ${cityLower}`,
              `second hand ${brandLower} ${cityLower}`,
            ],
            params: { makerName: brand, city, vehicleType },
          });

          if (modelSlug) {
            const modelCitySlug = `buy-used-${brandSlug}-${modelSlug}-${kind}-${citySlug}`;
            bump(modelCitySlug);
            pushFilterItem(items, seen, {
              slug: modelCitySlug,
              title: `Used ${brand} ${model} in ${city}`,
              keywords: [
                brandLower, modelLower, cityLower,
                `used ${modelLower} in ${cityLower}`,
                `used ${brandLower} ${modelLower} in ${cityLower}`,
                `used ${modelLower} near me`,
                `used ${modelLower} near ${cityLower}`,
                `used ${brandLower} ${modelLower} near me`,
                `second hand ${modelLower} ${cityLower}`,
                ...shortModelKeywords(model).map((k) => `${k} in ${cityLower}`),
                ...shortModelKeywords(model).map((k) => `${k} near me`),
              ],
              params: {
                makerName: brand,
                modelName: model,
                city,
                vehicleType,
              },
            });
          }
        }

        if (stateSlug) {
          if (consultantPlaces.states?.has(stateSlug)) {
            bump(`buy-used-${brandSlug}-${kind}-${stateSlug}`);
            if (modelSlug) {
              bump(`buy-used-${brandSlug}-${modelSlug}-${kind}-${stateSlug}`);
            }
          }
          pushFilterItem(items, seen, {
            slug: `buy-used-${brandSlug}-${kind}-${stateSlug}`,
            title: `Used ${brand} ${unit} in ${state}`,
            keywords: [
              brandLower, stateLower,
              `used ${brandLower} in ${stateLower}`,
            ],
            params: { makerName: brand, state, vehicleType },
          });

          if (modelSlug) {
            pushFilterItem(items, seen, {
              slug: `buy-used-${brandSlug}-${modelSlug}-${kind}-${stateSlug}`,
              title: `Used ${brand} ${model} in ${state}`,
              keywords: [
                brandLower, modelLower, stateLower,
                `used ${modelLower} in ${stateLower}`,
                `used ${brandLower} ${modelLower} in ${stateLower}`,
                ...shortModelKeywords(model),
              ],
              params: {
                makerName: brand,
                modelName: model,
                state,
                vehicleType,
              },
            });
          }
        }
      }

      pageNo += 1;
    }

    console.log(`[Cron] Inventory landings loaded: ${items.length} unique entries.`);
  } catch (err) {
    console.warn('[Cron] Warning fetching inventory landings:', err.message);
  }
  return { items, comboHits };
}

/**
 * Fetch auto consultants / storefronts from backend API
 */
async function fetchAutoConsultants() {
  const consultants = [];
  const processedIds = [];
  const places = { cities: new Map(), states: new Map() };
  try {
    const cleanApiUrl = normalizeApiBase(API_BASE_URL).replace(/\/$/, '');
    let pageNo = 1;
    let totalPages = 1;

    // Prefer full SEO list so titles/usernames stay complete (not only unsynced delta)
    let endpoint = `${cleanApiUrl}/homefeed/consultations/seo`;
    console.log(`[Cron] Fetching all auto consultants from ${endpoint}...`);

    let res = await fetch(`${endpoint}?pageNo=1&size=100`);
    if (!res.ok) {
      endpoint = `${cleanApiUrl}/homefeed/consultations/seo/unsynced`;
      console.log(`[Cron] Fallback unsynced consultants from ${endpoint}...`);
      res = await fetch(`${endpoint}?pageNo=1&size=100`);
    }

    while (pageNo <= totalPages) {
      if (pageNo > 1) {
        res = await fetch(`${endpoint}?pageNo=${pageNo}&size=100`);
      }
      if (!res.ok) break;

      const data = await res.json();
      const list = data?.data || [];

      for (const store of list) {
        if (!store.username) continue;
        if (store.id) processedIds.push(store.id);

        const title = StringUtilsHasText(store.consultationName)
          ? store.consultationName.trim()
          : humanizeConsultationTitle(store.username);

        // Search keywords: clean slug + name words only — never raw digit usernames
        const cleanSlug = stripTrailingDigits(store.username).toLowerCase();
        const cityLower = store.cityName ? String(store.cityName).toLowerCase() : "";
        const cityName = store.cityName ? String(store.cityName).trim() : "";
        const stateName = store.stateName ? String(store.stateName).trim() : "";
        if (cityName) {
          const citySlug = slugifySegment(cityName.split(",")[0]);
          if (citySlug) places.cities.set(citySlug, cityName.split(",")[0].trim());
        }
        if (stateName) {
          const stateSlug = slugifySegment(stateName);
          if (stateSlug) places.states.set(stateSlug, stateName);
        }
        const keywords = new Set([
          ...(cleanSlug ? [cleanSlug] : []),
          ...(title.toLowerCase().split(/\s+/).filter((w) => w && !/^\d+$/.test(w))),
          ...(cityLower ? [cityLower] : []),
          ...(store.stateName ? [String(store.stateName).toLowerCase()] : []),
          'consultant', 'auto consultant', 'dealer', 'storefront',
          ...(cityLower
            ? [
                `auto consultant ${cityLower}`,
                `used cars ${cityLower}`,
                `${title.toLowerCase()} used cars`,
                `${title.toLowerCase()} ${cityLower}`,
              ]
            : [`${title.toLowerCase()} used cars`]),
        ]);

        const uniqueId = store.id ? `consultant_${store.id}` : `consultant_${store.username}`;

        consultants.push({
          id: uniqueId,
          title: title,
          keywords: Array.from(keywords).filter(Boolean),
          type: 'consultant',
          params: {
            username: store.username,
            ...(store.previousUsername ? { previousUsername: store.previousUsername } : {}),
            ...(store.id ? { consultationId: store.id } : {})
          }
        });
      }

      totalPages = data?.pageResponse?.totalPages || 1;
      pageNo++;
    }

    console.log(`[Cron] Successfully loaded ${consultants.length} auto-consultants.`);
  } catch (err) {
    console.warn('[Cron] Warning fetching auto consultants:', err.message);
  }
  return { consultants, places };
}

function StringUtilsHasText(s) {
  return typeof s === 'string' && s.trim().length > 0;
}

/** Strip trailing digit suffix from username (e.g. naammotors663505 → naammotors). */
function stripTrailingDigits(username) {
  return String(username || '').replace(/\d+$/, '').trim();
}

/** Display title from username without showing raw digit slug. */
function humanizeConsultationTitle(username) {
  if (!username) return 'Auto Consultant';
  const stripped = stripTrailingDigits(username).replace(/[-_]+/g, ' ').trim();
  return toTitleCase(stripped || username);
}

/**
 * Fetch and extract <loc> URLs from a sitemap (local path or remote HTTP URL)
 */
async function fetchSitemapLocs(sitemapUrlOrPath) {
  const locs = [];
  try {
    let xmlContent = '';
    if (sitemapUrlOrPath.startsWith('http://') || sitemapUrlOrPath.startsWith('https://')) {
      const res = await fetch(sitemapUrlOrPath);
      if (!res.ok) return locs;
      xmlContent = await res.text();
    } else if (fs.existsSync(sitemapUrlOrPath)) {
      xmlContent = fs.readFileSync(sitemapUrlOrPath, 'utf8');
    } else {
      return locs;
    }

    const matches = xmlContent.match(/<loc>(.*?)<\/loc>/g) || [];
    for (const m of matches) {
      const u = m.replace(/<\/?loc>/g, '').trim();
      if (u) locs.push(u);
    }
  } catch (err) {
    console.warn(`[Cron] Warning reading ${sitemapUrlOrPath}:`, err.message);
  }
  return locs;
}

/**
 * Main sitemap index generator function
 */
async function generateSearchIndex() {
  console.log('[Cron] Generating search index from sitemaps, auto-consultants, Brand + Location combinations, and GEO suggestions...');

  const itemsMap = new Map();

  // 1. Pre-populate essential curated search filter items matching schema spec
  const defaultItems = [
    {
      id: 'used_cars_honda_city_ahmedabad',
      title: 'Honda City in Ahmedabad',
      keywords: ['honda', 'city', 'ahmedabad', 'sedan', 'used car'],
      type: 'vehicle_filter',
      params: {
        makerName: 'Honda',
        modelName: 'City',
        city: 'Ahmedabad',
        vehicleType: 'FOUR_WHEELER'
      }
    },
    {
      id: 'used_cars_suv_under_5_lakh',
      title: 'SUVs Under ₹5 Lakhs',
      keywords: ['suv', 'under 5 lakh', 'budget cars'],
      type: 'vehicle_filter',
      params: {
        vehicleSubType: 'SUV',
        maxPrice: 500000,
        vehicleType: 'FOUR_WHEELER'
      }
    },
    {
      id: 'reecomm_inspected_four_wheeler',
      title: 'Reecomm Inspected Cars',
      keywords: ['inspected', 'verified', 'quality checked'],
      type: 'vehicle_filter',
      params: {
        avxInspected: true,
        vehicleType: 'FOUR_WHEELER',
        slug: 'buy-used-inspected-cars'
      }
    }
  ];

  for (const item of defaultItems) {
    itemsMap.set(item.id, item);
  }

  // 2. Add Brand + Location (e.g. Used Kia Cars in Ahmedabad)
  const brandGeoItems = generateBrandLocationCombinations();
  for (const item of brandGeoItems) {
    itemsMap.set(item.id, item);
  }

  // 2b. Consultant cities decide which brand/model place pages are indexable
  const { consultants: consultantItems, places: consultantPlaces } =
    await fetchAutoConsultants();
  const { items: inventoryItems, comboHits } =
    await fetchInventoryLandingItems(consultantPlaces);
  for (const item of inventoryItems) {
    itemsMap.set(item.id, item);
  }

  // 3. Storefronts already loaded with their cities and states
  const activeConsultantUsernames = new Set();
  const activeConsultantIds = new Set();

  for (const item of consultantItems) {
    if (item.params?.username) activeConsultantUsernames.add(item.params.username.toLowerCase());
    if (item.params?.consultationId) activeConsultantIds.add(item.params.consultationId);
  }

  // Remove any obsolete consultant entries from itemsMap (e.g. defaultItems or old username keys)
  for (const [key, val] of itemsMap.entries()) {
    if (val.type === 'consultant') {
      const u = val.params?.username ? val.params.username.toLowerCase() : '';
      const cId = val.params?.consultationId;
      if (key.startsWith('consultant_') || u) {
        if ((cId && !activeConsultantIds.has(cId)) || (u && !activeConsultantUsernames.has(u))) {
          itemsMap.delete(key);
        }
      }
    }
  }

  for (const item of consultantItems) {
    itemsMap.set(item.id, item);
  }

  // 4. Load GEO + Brand + Model search combinations from searchSuggestions.json
  try {
    const suggestionsPath = path.join(DATA_DIR, 'searchSuggestions.json');
    if (fs.existsSync(suggestionsPath)) {
      console.log('[Cron] Processing GEO and Brand suggestions from searchSuggestions.json...');
      const rawData = fs.readFileSync(suggestionsPath, 'utf8');
      const suggestions = JSON.parse(rawData);

      for (const item of suggestions) {
        if (!item.link) continue;
        const parsed = parseUrlPath(item.link);
        if (parsed) {
          // Skip obsolete consultant URLs if username isn't active in API
          if (parsed.type === 'consultant') {
            const u = parsed.params?.username?.toLowerCase();
            if (u && activeConsultantUsernames.size > 0 && !activeConsultantUsernames.has(u)) {
              continue;
            }
          }
          if (item.brand) parsed.params.makerName = item.brand;
          if (item.model) parsed.params.modelName = item.model;
          if (item.label) parsed.title = item.label;

          const titleWords = parsed.title.toLowerCase().split(' ').filter(w => w.length > 1);
          parsed.keywords = Array.from(new Set([...(parsed.keywords || []), ...titleWords]));

          if (!itemsMap.has(parsed.id)) {
            itemsMap.set(parsed.id, parsed);
          }
        }
      }
    }
  } catch (err) {
    console.warn('[Cron] Warning processing searchSuggestions.json:', err.message);
  }

  // 5. Parse main public/sitemap.xml and all state XML files in public/sitemaps
  const sitemapsToProcess = [];

  const mainSitemapPath = path.join(PUBLIC_DIR, 'sitemap.xml');
  if (fs.existsSync(mainSitemapPath)) {
    sitemapsToProcess.push(mainSitemapPath);
  }

  const sitemapsDir = path.join(PUBLIC_DIR, 'sitemaps');
  if (fs.existsSync(sitemapsDir)) {
    const stateFiles = fs.readdirSync(sitemapsDir);
    for (const file of stateFiles) {
      if (file.endsWith('.xml')) {
        sitemapsToProcess.push(path.join(sitemapsDir, file));
      }
    }
  }

  for (const target of sitemapsToProcess) {
    const urls = await fetchSitemapLocs(target);
    for (const urlTag of urls) {
      if (urlTag.endsWith('.xml')) {
        const subUrls = await fetchSitemapLocs(urlTag);
        for (const subUrl of subUrls) {
          const item = parseUrlPath(subUrl);
          if (item && item.type === 'consultant') {
            const u = item.params?.username?.toLowerCase();
            if (u && activeConsultantUsernames.size > 0 && !activeConsultantUsernames.has(u)) continue;
          }
          if (item && !itemsMap.has(item.id)) {
            itemsMap.set(item.id, item);
          }
        }
      } else {
        const item = parseUrlPath(urlTag);
        if (item && item.type === 'consultant') {
          const u = item.params?.username?.toLowerCase();
          if (u && activeConsultantUsernames.size > 0 && !activeConsultantUsernames.has(u)) continue;
        }
        if (item && !itemsMap.has(item.id)) {
          itemsMap.set(item.id, item);
        }
      }
    }
  }

  const finalIndexItems = Array.from(itemsMap.values());

  // Build inventory-driven popular links for home / hubs (ranked by live listing hits)
  try {
    const popularLinks = [];
    const seenHref = new Set();
    const pushLink = (label, href) => {
      if (!href || seenHref.has(href) || popularLinks.length >= 16) return;
      seenHref.add(href);
      popularLinks.push({ label, href });
    };

    pushLink("Used Cars for Sale", "/search/buy-used-cars");
    pushLink("Used Bikes for Sale", "/search/buy-used-two-wheelers");

    const rankedSlugs = [...comboHits.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([slug]) => slug);

    const modelCitySlugs = rankedSlugs.filter(
      (slug) =>
        /-cars-[a-z0-9-]+$/.test(slug) &&
        !slug.startsWith("buy-used-cars-") &&
        slug.includes("-cars-"),
    );
    for (const slug of modelCitySlugs.slice(0, 6)) {
      const item = finalIndexItems.find((i) => i.params?.slug === slug);
      const brand = item?.params?.makerName || "";
      const model = item?.params?.modelName || "";
      const city = item?.params?.city || "";
      pushLink(
        item?.title ||
          (brand && model && city
            ? `Used ${brand} ${model} in ${city}`
            : slug.replace(/^buy-used-/, "Used ").replace(/-/g, " ")),
        `/search/${slug}`,
      );
    }

    const cityHubSlugs = rankedSlugs.filter((slug) =>
      /^buy-used-cars-[a-z0-9-]+$/.test(slug),
    );
    for (const slug of cityHubSlugs.slice(0, 3)) {
      const item = finalIndexItems.find((i) => i.params?.slug === slug);
      const city = item?.params?.city || slug.replace("buy-used-cars-", "");
      pushLink(
        item?.title || `Used Cars in ${String(city).replace(/-/g, " ")}`,
        `/search/${slug}`,
      );
    }

    const bikeCityHubSlugs = rankedSlugs.filter((slug) =>
      /^buy-used-two-wheelers-[a-z0-9-]+$/.test(slug),
    );
    for (const slug of bikeCityHubSlugs.slice(0, 3)) {
      const item = finalIndexItems.find((i) => i.params?.slug === slug);
      const city =
        item?.params?.city || slug.replace("buy-used-two-wheelers-", "");
      pushLink(
        item?.title || `Used Bikes in ${String(city).replace(/-/g, " ")}`,
        `/search/${slug}`,
      );
    }

    // Fallback: curated model×city if inventory was empty
    if (popularLinks.length < 6) {
      for (const item of finalIndexItems) {
        if (popularLinks.length >= 16) break;
        const slug = item.params?.slug;
        if (
          !slug ||
          !item.params?.makerName ||
          !item.params?.modelName ||
          !item.params?.city
        ) {
          continue;
        }
        pushLink(item.title || slug, `/search/${slug}`);
      }
    }

    const popularPath = path.join(PUBLIC_DIR, "seo_popular_links.json");
    if (!fs.existsSync(PUBLIC_DIR)) {
      fs.mkdirSync(PUBLIC_DIR, { recursive: true });
    }
    fs.writeFileSync(popularPath, JSON.stringify(popularLinks, null, 2), "utf8");
    console.log(`[Cron] Wrote ${popularLinks.length} popular SEO links to ${popularPath}`);

    const placeLinks = {};
    const FOCUS_STOREFRONTS = {
      palanpur: {
        label: "Aabad Motors — Auto Consultant Palanpur",
        href: "/auto-consultant/aabadmotors",
      },
    };
    for (const slug of comboHits.keys()) {
      const match = slug.match(/^buy-used-(.+)-(cars|two-wheelers)-([a-z0-9-]+)$/);
      if (!match) continue;
      const place = match[3];
      const isConsultantPlace =
        consultantPlaces.cities.has(place) || consultantPlaces.states.has(place);
      if (!isConsultantPlace) continue;
      if (!placeLinks[place]) placeLinks[place] = [];
      const href = `/search/${slug}`;
      if (placeLinks[place].some((item) => item.href === href)) continue;
      if (placeLinks[place].length >= 24) continue;
      const item = finalIndexItems.find((entry) => entry.params?.slug === slug);
      placeLinks[place].push({
        label: item?.title || titleCaseFromSlug(slug.replace(/^buy-used-/, "")),
        href,
      });
    }
    for (const place of Object.keys(placeLinks)) {
      const priority = [
        {
          label: `Used cars in ${titleCaseFromSlug(place)}`,
          href: `/search/buy-used-cars-${place}`,
        },
        {
          label: `Used bikes in ${titleCaseFromSlug(place)}`,
          href: `/search/buy-used-two-wheelers-${place}`,
        },
      ];
      if (FOCUS_STOREFRONTS[place]) priority.push(FOCUS_STOREFRONTS[place]);
      for (const item of [...priority].reverse()) {
        if (placeLinks[place].some((x) => x.href === item.href)) continue;
        placeLinks[place].unshift(item);
      }
      placeLinks[place] = placeLinks[place].slice(0, 24);
    }
    const placeLinksPath = path.join(PUBLIC_DIR, "seo_place_links.json");
    fs.writeFileSync(placeLinksPath, JSON.stringify(placeLinks, null, 2), "utf8");
    console.log(
      `[Cron] Wrote brand links for ${Object.keys(placeLinks).length} consultant places to ${placeLinksPath}`
    );

    // Sitemap allowlist: hubs + inventory + focus GEO (excludes empty exotic brand×state grids)
    const sitemapSlugs = new Set();
    const addSlug = (s) => {
      if (s) sitemapSlugs.add(s);
    };
    addSlug("buy-used-cars");
    addSlug("buy-used-two-wheelers");
    addSlug("buy-used-inspected-cars");
    [
      "buy-used-cars-under-3-lakhs",
      "buy-used-cars-under-5-lakhs",
      "buy-used-cars-under-10-lakhs",
      "buy-used-cars-under-15-lakhs",
      "buy-used-petrol-cars",
      "buy-used-diesel-cars",
      "buy-used-cng-cars",
      "buy-used-electric-cars",
      "buy-used-suv-cars",
      "buy-used-sedan-cars",
      "buy-used-hatchback-cars",
    ].forEach(addSlug);
    // Inventory GEO: only slugs with enough live hits (avoid thin doorway crawl)
    const stockedCitySlugs = new Set();
    let comboHitsAboveMin = 0;
    for (const [slug, count] of comboHits.entries()) {
      if (count >= MIN_SITEMAP_LISTINGS) {
        addSlug(slug);
        comboHitsAboveMin += 1;
      }
      const cityHub = slug.match(/^buy-used-(?:cars|two-wheelers)-([a-z0-9-]+)$/);
      if (cityHub && count >= MIN_SITEMAP_LISTINGS) {
        stockedCitySlugs.add(cityHub[1]);
      }
      const geoTail = slug.match(/-(?:cars|two-wheelers)-([a-z0-9-]+)$/);
      if (geoTail && count >= MIN_SITEMAP_LISTINGS) {
        stockedCitySlugs.add(geoTail[1]);
      }
    }
    for (const city of FOCUS_CITIES) {
      const c = slugifySegment(city);
      const carHits = comboHits.get(`buy-used-cars-${c}`) || 0;
      const bikeHits = comboHits.get(`buy-used-two-wheelers-${c}`) || 0;
      if (ALWAYS_ON_CITY_SLUGS.has(c) || carHits >= MIN_SITEMAP_LISTINGS) {
        addSlug(`buy-used-cars-${c}`);
      }
      if (ALWAYS_ON_CITY_SLUGS.has(c) || bikeHits >= MIN_SITEMAP_LISTINGS) {
        addSlug(`buy-used-two-wheelers-${c}`);
      }
    }
    // National brand + model hubs (always) — inventory-backed GEO comes from comboHits only
    for (const { brandSlug, modelSlug } of POPULAR_CAR_MODELS) {
      addSlug(`buy-used-${brandSlug}-${modelSlug}-cars`);
    }
    for (const { brandSlug, modelSlug } of POPULAR_BIKE_MODELS) {
      addSlug(`buy-used-${brandSlug}-${modelSlug}-two-wheelers`);
    }
    for (const brand of ALL_CAR_BRANDS) {
      addSlug(`buy-used-${slugifySegment(brand)}-cars`);
    }
    for (const brand of TWO_WHEELER_BRANDS) {
      const b = slugifySegment(brand);
      addSlug(`buy-used-${b}-two-wheelers`);
    }
    const volumeBrands = [
      "Hyundai",
      "Maruti Suzuki",
      "Tata",
      "Mahindra",
      "Honda",
      "Toyota",
      "Kia",
      "Ford",
      "Renault",
      "Volkswagen",
      "Skoda",
      "MG",
      "Nissan",
    ];
    // Brand × state seed for Gujarat volume brands (state pages); city GEO stays comboHits-gated
    for (const brand of volumeBrands) {
      const b = slugifySegment(brand);
      addSlug(`buy-used-${b}-cars`);
      addSlug(`buy-used-${b}-cars-gujarat`);
    }
    const allowPath = path.join(PUBLIC_DIR, "seo_sitemap_slugs.json");
    fs.writeFileSync(
      allowPath,
      JSON.stringify({ generatedAt: new Date().toISOString(), slugs: Array.from(sitemapSlugs) }, null, 2),
      "utf8",
    );
    console.log(`[Cron] Wrote ${sitemapSlugs.size} sitemap allowlist slugs to ${allowPath}`);

    const citiesWithCuratedNotes = new Set([
      "ahmedabad",
      "palanpur",
      "visnagar",
      "siddhpur",
      "kanodar",
      "surat",
      "mehsana",
      "gandhinagar",
      "patan",
      "unjha",
      "chhapi",
      "tharad",
      "himatnagar",
      "vadodara",
      "rajkot",
      "gujarat",
      "anand",
      "jalor",
      "rajasthan",
      "banas-kantha",
      "delhi",
    ]);
    const coveragePath = path.join(PUBLIC_DIR, "seo_inventory_coverage.json");
    const topCombos = [...comboHits.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 40)
      .map(([slug, count]) => ({ slug, count }));
    fs.writeFileSync(
      coveragePath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          minSitemapListings: MIN_SITEMAP_LISTINGS,
          sitemapSlugCount: sitemapSlugs.size,
          comboHitsAboveMin,
          stockedCityCount: stockedCitySlugs.size,
          topCombos,
          citiesNeedingNotes: [...stockedCitySlugs].filter(
            (c) => !citiesWithCuratedNotes.has(c),
          ),
        },
        null,
        2,
      ),
      "utf8",
    );
    console.log(`[Cron] Wrote inventory coverage report to ${coveragePath}`);
  } catch (popErr) {
    console.warn("[Cron] popular links write skipped:", popErr.message);
  }

  try {
    if (!fs.existsSync(PUBLIC_DIR)) {
      fs.mkdirSync(PUBLIC_DIR, { recursive: true });
    }
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(finalIndexItems, null, 2), 'utf8');
    console.log(`[Cron] Successfully generated search index with ${finalIndexItems.length} entries at ${OUTPUT_FILE}`);
  } catch (err) {
    console.warn(`[Cron] File write skipped (read-only filesystem): ${err.message}`);
  }
  return finalIndexItems;
}

if (require.main === module) {
  generateSearchIndex()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('[Cron] Error generating search index:', err);
      process.exit(1);
    });
}

module.exports = { generateSearchIndex, parseUrlPath };
