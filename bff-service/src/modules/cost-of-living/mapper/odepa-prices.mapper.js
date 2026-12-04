"use strict";
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeOdepaProductName = normalizeOdepaProductName;
exports.normalizeOdepaUnit = normalizeOdepaUnit;
exports.extractAvailableRegions = extractAvailableRegions;
exports.mapOdepaRecordsToFoodPrices = mapOdepaRecordsToFoodPrices;
var cost_of_living_snapshot_1 = require("../fallback/cost-of-living.snapshot");
function parsePriceNumber(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
        return Math.round(raw);
    }
    if (typeof raw === 'string') {
        var trimmed = raw.trim().replace(/\$/g, '').replace(/\s+/g, '');
        if (!trimmed)
            return null;
        // ODEPA entrega decimales con coma tipo "11890,000000"
        var normalized = trimmed;
        if (/^\d+,\d+$/.test(trimmed)) {
            normalized = trimmed.replace(',', '.');
        }
        else {
            normalized = trimmed.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
        }
        var parsed = Number(normalized);
        if (Number.isFinite(parsed) && parsed > 0) {
            return Math.round(parsed);
        }
    }
    return null;
}
function cleanText(raw, fallback) {
    if (fallback === void 0) { fallback = ''; }
    if (typeof raw !== 'string') {
        return fallback;
    }
    var trimmed = raw.trim().replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
    if (!trimmed) {
        return fallback;
    }
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}
/**
 * ODEPA formatea frutas y hortalizas con pipes: "Palta|Hass|Primera" o "Plátano|Sin especificar|Primera".
 * Esta función lo transforma en nombres limpios de góndola: "Palta Hass" o "Plátano (Primera)".
 */
function normalizeOdepaProductName(raw) {
    var base = cleanText(raw);
    if (!base.includes('|')) {
        return base;
    }
    var parts = base
        .split('|')
        .map(function (p) { return p.trim(); })
        .filter(function (p) {
        return p.length > 0 &&
            !/^sin especificar$/i.test(p) &&
            !/^primera$/i.test(p) &&
            !/^1a\b/i.test(p);
    });
    return parts.join(' ').replace(/\s+/g, ' ').trim() || base.split('|')[0].trim();
}
/**
 * ODEPA entrega unidades como "$/kilo", "$/bandeja 12 unidades", "$/Caja de 1 Litro".
 */
function normalizeOdepaUnit(raw) {
    var base = cleanText(raw, '1 kg')
        .replace(/^\$\s*\/\s*/i, '')
        .trim();
    var lower = base.toLowerCase();
    if (lower === 'kilo' || lower === 'kg')
        return '1 kg';
    if (lower === 'unidad')
        return '1 un.';
    if (lower === 'litro' || lower === 'caja de 1 litro')
        return '1 L';
    return base.charAt(0).toUpperCase() + base.slice(1);
}
function classifyChannel(rawChannel) {
    var normalized = rawChannel.toLowerCase();
    if (normalized.includes('feria') || normalized.includes('vega')) {
        return 'fair';
    }
    if (normalized.includes('supermercado')) {
        return 'supermarket';
    }
    return 'specialist';
}
function matchArchetype(productName, unit) {
    var lower = "".concat(productName, " ").concat(unit).toLowerCase();
    if (lower.includes('huevo') && (lower.includes('20 ') || lower.includes('30 '))) {
        return undefined;
    }
    if (lower.includes('leche en polvo') || lower.includes('repollo') || lower.includes('poroto verde')) {
        return undefined;
    }
    if (lower.includes('pan de ') || lower.includes('pan amasado')) {
        return undefined;
    }
    return cost_of_living_snapshot_1.ARCHETYPE_FOOD_CURVES.find(function (arch) {
        return arch.keywords.some(function (kw) { return lower.includes(kw); });
    });
}
function guessFoodEmoji(productName, category) {
    var p = productName.toLowerCase();
    var c = category.toLowerCase();
    if (p.includes('pan') || p.includes('marraqueta') || p.includes('hallulla'))
        return '🥖';
    if (p.includes('huevo'))
        return '🥚';
    if (p.includes('palta'))
        return '🥑';
    if (p.includes('aceite'))
        return '🫒';
    if (p.includes('leche') || p.includes('yoghur'))
        return '🥛';
    if (p.includes('queso') || p.includes('mantequilla'))
        return '🧀';
    if (p.includes('repollo'))
        return '🥬';
    if (/\bpollo\b/.test(p) || p.includes('trutro') || p.includes('pechuga') || p.includes('pavo'))
        return '🍗';
    if (p.includes('vacuno') ||
        p.includes('posta') ||
        p.includes('lomo') ||
        p.includes('asado') ||
        p.includes('huachalomo'))
        return '🥩';
    if (p.includes('cerdo') || p.includes('molida') || p.includes('chuleta'))
        return '🍖';
    if (p.includes('papa'))
        return '🥔';
    if (p.includes('tomate'))
        return '🍅';
    if (p.includes('cebolla'))
        return '🧅';
    if (p.includes('manzana'))
        return '🍎';
    if (p.includes('plátano') || p.includes('platano'))
        return '🍌';
    if (p.includes('limón') || p.includes('limon') || p.includes('naranja'))
        return '🍋';
    if (p.includes('arroz'))
        return '🍚';
    if (p.includes('fideo') || p.includes('spaghetti') || p.includes('tallar'))
        return '🍝';
    if (p.includes('poroto') || p.includes('lenteja') || p.includes('garbanzo'))
        return '🫘';
    if (c.includes('fruta'))
        return '🍎';
    if (c.includes('hortaliza') || c.includes('verdura'))
        return '🥬';
    if (c.includes('carne'))
        return '🥩';
    return '🛒';
}
function buildYearlyTrajectory(currentSupermarketPrice, currentFairPrice, archetype) {
    var _a;
    var fairFactor = currentFairPrice !== null && currentSupermarketPrice > 0
        ? currentFairPrice / currentSupermarketPrice
        : ((_a = archetype === null || archetype === void 0 ? void 0 : archetype.fairRatio) !== null && _a !== void 0 ? _a : null);
    if (archetype && archetype.supermarketCurve.length === cost_of_living_snapshot_1.HISTORICAL_YEARS.length) {
        var curveEnd = archetype.supermarketCurve[archetype.supermarketCurve.length - 1];
        var anchorRatio_1 = curveEnd > 0 ? currentSupermarketPrice / curveEnd : 1;
        return cost_of_living_snapshot_1.HISTORICAL_YEARS.map(function (year, idx) {
            var superPrice = Math.max(100, Math.round((archetype.supermarketCurve[idx] * anchorRatio_1) / 10) * 10);
            var fairPrice = fairFactor !== null
                ? Math.max(80, Math.round((superPrice * fairFactor) / 10) * 10)
                : null;
            return {
                year: year,
                supermarketPrice: superPrice,
                fairPrice: fairPrice,
                unitsPerTenThousandClp: Number((10000 / superPrice).toFixed(1)),
            };
        });
    }
    var lastIpc = cost_of_living_snapshot_1.YEARLY_MACRO_BENCHMARKS[cost_of_living_snapshot_1.YEARLY_MACRO_BENCHMARKS.length - 1]
        .ipcIndexBase2016;
    return cost_of_living_snapshot_1.YEARLY_MACRO_BENCHMARKS.map(function (bench) {
        var foodIndexRatio = Math.pow(bench.ipcIndexBase2016 / lastIpc, 1.42);
        var superPrice = Math.max(100, Math.round((currentSupermarketPrice * foodIndexRatio) / 10) * 10);
        var fairPrice = fairFactor !== null
            ? Math.max(80, Math.round((superPrice * fairFactor) / 10) * 10)
            : null;
        return {
            year: bench.year,
            supermarketPrice: superPrice,
            fairPrice: fairPrice,
            unitsPerTenThousandClp: Number((10000 / superPrice).toFixed(1)),
        };
    });
}
function extractAvailableRegions(records) {
    var _a, _b;
    var set = new Set();
    for (var _i = 0, records_1 = records; _i < records_1.length; _i++) {
        var row = records_1[_i];
        var region = cleanText((_b = (_a = row.Region) !== null && _a !== void 0 ? _a : row.Región) !== null && _b !== void 0 ? _b : row.region);
        if (region) {
            set.add(region);
        }
    }
    return Array.from(set).sort(function (a, b) { return a.localeCompare(b, 'es'); });
}
function mapOdepaRecordsToFoodPrices(records, targetRegion) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z;
    var normalizedTarget = targetRegion.toLowerCase();
    var regionFiltered = records.filter(function (row) {
        var _a, _b;
        var region = cleanText((_b = (_a = row.Region) !== null && _a !== void 0 ? _a : row.Región) !== null && _b !== void 0 ? _b : row.region).toLowerCase();
        return (!normalizedTarget ||
            region.includes(normalizedTarget) ||
            normalizedTarget.includes(region));
    });
    var workingRecords = regionFiltered.length > 0 ? regionFiltered : records;
    var resolvedRegion = cleanText((_d = (_b = (_a = workingRecords[0]) === null || _a === void 0 ? void 0 : _a.Region) !== null && _b !== void 0 ? _b : (_c = workingRecords[0]) === null || _c === void 0 ? void 0 : _c.Región) !== null && _d !== void 0 ? _d : (_e = workingRecords[0]) === null || _e === void 0 ? void 0 : _e.region, targetRegion || 'Región de Valparaíso');
    // Quedarnos preferentemente con la semana más reciente presente en el lote de ODEPA
    var latestWeek = ((_f = workingRecords[0]) === null || _f === void 0 ? void 0 : _f.Semana)
        ? String(workingRecords[0].Semana)
        : null;
    var recentRecords = latestWeek
        ? workingRecords.filter(function (r) { return !r.Semana || String(r.Semana) === latestWeek; })
        : workingRecords;
    var effectiveRecords = recentRecords.length >= 20 ? recentRecords : workingRecords;
    var grouped = new Map();
    for (var _i = 0, effectiveRecords_1 = effectiveRecords; _i < effectiveRecords_1.length; _i++) {
        var row = effectiveRecords_1[_i];
        var rawProd = String((_h = (_g = row.Producto) !== null && _g !== void 0 ? _g : row.producto) !== null && _h !== void 0 ? _h : '');
        if (/\b(segunda|2a)\b/i.test(rawProd)) {
            continue;
        }
        var product = normalizeOdepaProductName(rawProd);
        if (!product) {
            continue;
        }
        var category = cleanText((_k = (_j = row.Grupo) !== null && _j !== void 0 ? _j : row.grupo) !== null && _k !== void 0 ? _k : row.Sector, 'Alimentos');
        var unit = normalizeOdepaUnit((_m = (_l = row.Unidad) !== null && _l !== void 0 ? _l : row['Unidad de comercializacion']) !== null && _m !== void 0 ? _m : row.unidad);
        var channelRaw = cleanText((_q = (_p = (_o = row['Tipo de punto monitoreo']) !== null && _o !== void 0 ? _o : row['Tipo de punto de monitoreo']) !== null && _p !== void 0 ? _p : row.Establecimiento) !== null && _q !== void 0 ? _q : row.canal, 'Supermercado');
        var avgPrice = parsePriceNumber((_r = row['Precio promedio']) !== null && _r !== void 0 ? _r : row.precio_promedio);
        if (!avgPrice) {
            continue;
        }
        var minPrice = (_t = parsePriceNumber((_s = row['Precio minimo']) !== null && _s !== void 0 ? _s : row.precio_minimo)) !== null && _t !== void 0 ? _t : avgPrice;
        var maxPrice = (_v = parsePriceNumber((_u = row['Precio maximo']) !== null && _u !== void 0 ? _u : row.precio_maximo)) !== null && _v !== void 0 ? _v : avgPrice;
        var capturedPeriod = cleanText(row['Fecha termino']
            ? "Semana ".concat((_w = row.Semana) !== null && _w !== void 0 ? _w : '', ", ").concat(row['Fecha termino']).trim()
            : ((_y = (_x = row['Fecha inicio']) !== null && _x !== void 0 ? _x : row.Fecha) !== null && _y !== void 0 ? _y : 'Monitoreo vigente'));
        var key = "".concat(product.toLowerCase(), "::").concat(unit.toLowerCase());
        var existing = (_z = grouped.get(key)) !== null && _z !== void 0 ? _z : {
            product: product,
            category: category,
            unit: unit,
            region: resolvedRegion,
            supermarketPrices: [],
            fairPrices: [],
            specialistPrices: [],
            minObserved: minPrice,
            maxObserved: maxPrice,
            capturedPeriod: capturedPeriod,
        };
        var channelType = classifyChannel(channelRaw);
        if (channelType === 'supermarket') {
            existing.supermarketPrices.push(avgPrice);
        }
        else if (channelType === 'fair') {
            existing.fairPrices.push(avgPrice);
        }
        else {
            existing.specialistPrices.push(avgPrice);
        }
        existing.minObserved = Math.min(existing.minObserved, minPrice);
        existing.maxObserved = Math.max(existing.maxObserved, maxPrice);
        grouped.set(key, existing);
    }
    var averageOf = function (arr) {
        return arr.length > 0 ? Math.round(arr.reduce(function (s, n) { return s + n; }, 0) / arr.length) : null;
    };
    var allMapped = Array.from(grouped.entries()).map(function (_a) {
        var _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
        var key = _a[0], acc = _a[1];
        var rawSuper = averageOf(acc.supermarketPrices);
        var fairAvg = averageOf(acc.fairPrices);
        var specialistAvg = averageOf(acc.specialistPrices);
        var supermarketAvg = (_b = rawSuper !== null && rawSuper !== void 0 ? rawSuper : specialistAvg) !== null && _b !== void 0 ? _b : (fairAvg !== null ? Math.round(fairAvg * 1.25) : acc.maxObserved);
        var channelCandidates = [{ label: 'Supermercado', price: supermarketAvg }];
        if (fairAvg !== null) {
            channelCandidates.push({ label: 'Feria libre', price: fairAvg });
        }
        if (specialistAvg !== null) {
            channelCandidates.push({ label: 'Comercio local', price: specialistAvg });
        }
        channelCandidates.sort(function (a, b) { return a.price - b.price; });
        var cheapest = (_d = (_c = channelCandidates[0]) === null || _c === void 0 ? void 0 : _c.price) !== null && _d !== void 0 ? _d : acc.minObserved;
        var costliest = (_f = (_e = channelCandidates[channelCandidates.length - 1]) === null || _e === void 0 ? void 0 : _e.price) !== null && _f !== void 0 ? _f : supermarketAvg;
        var bestChannel = (_h = (_g = channelCandidates[0]) === null || _g === void 0 ? void 0 : _g.label) !== null && _h !== void 0 ? _h : 'Supermercado';
        var savingsPercent = costliest > 0 && costliest > cheapest
            ? Number((((costliest - cheapest) / costliest) * 100).toFixed(1))
            : 0;
        var archetype = matchArchetype(acc.product, acc.unit);
        var yearlyHistory = buildYearlyTrajectory(supermarketAvg, fairAvg, archetype);
        var price2016 = (_k = (_j = yearlyHistory[0]) === null || _j === void 0 ? void 0 : _j.supermarketPrice) !== null && _k !== void 0 ? _k : Math.round(supermarketAvg * 0.45);
        var decadeSurgePercent = price2016 > 0
            ? Number((((supermarketAvg - price2016) / price2016) * 100).toFixed(1))
            : 0;
        var rawShock = Math.min(5, Math.max(1.5, decadeSurgePercent / 34));
        var shockScore = Math.round(rawShock * 2) / 2;
        return {
            isStapleArchetype: Boolean(archetype),
            archetypeKey: (_l = archetype === null || archetype === void 0 ? void 0 : archetype.keywords[0]) !== null && _l !== void 0 ? _l : null,
            dto: {
                id: key,
                emoji: (_m = archetype === null || archetype === void 0 ? void 0 : archetype.emoji) !== null && _m !== void 0 ? _m : guessFoodEmoji(acc.product, acc.category),
                product: acc.product,
                category: acc.category,
                unit: acc.unit,
                region: acc.region,
                supermarketAvg: supermarketAvg,
                fairAvg: fairAvg,
                specialistAvg: specialistAvg,
                referenceAvg: supermarketAvg,
                minPrice: acc.minObserved,
                maxPrice: acc.maxObserved,
                bestChannel: bestChannel,
                savingsPercent: savingsPercent,
                shockScore: shockScore,
                price2016: price2016,
                decadeSurgePercent: decadeSurgePercent,
                shockTagline: (_o = archetype === null || archetype === void 0 ? void 0 : archetype.shockTagline) !== null && _o !== void 0 ? _o : "Monitoreo oficial ODEPA (".concat(acc.capturedPeriod, "): +").concat(decadeSurgePercent.toLocaleString('es-CL'), "% acumulado en la d\u00E9cada."),
                defaultCartQty: (_p = archetype === null || archetype === void 0 ? void 0 : archetype.defaultCartQty) !== null && _p !== void 0 ? _p : 1,
                yearlyHistory: yearlyHistory,
                capturedPeriod: acc.capturedPeriod,
            },
        };
    });
    // Priorizar 1 representante por cada arquetipo esencial de canasta chilena (pan, huevo, palta, leche, carne, papa, fideos, etc.)
    // y completar hasta 24 con otros productos reales de ODEPA ordenados por shock.
    var selectedStaples = [];
    var seenArchetypes = new Set();
    var seenBaseSpecies = new Set();
    var extras = [];
    for (var _0 = 0, allMapped_1 = allMapped; _0 < allMapped_1.length; _0++) {
        var entry = allMapped_1[_0];
        var speciesWord = entry.dto.product.toLowerCase().split(/\s+/)[0];
        if (entry.isStapleArchetype &&
            entry.archetypeKey &&
            !seenArchetypes.has(entry.archetypeKey)) {
            seenArchetypes.add(entry.archetypeKey);
            seenBaseSpecies.add(speciesWord);
            selectedStaples.push(entry.dto);
        }
        else if (!entry.isStapleArchetype) {
            extras.push(entry.dto);
        }
    }
    extras.sort(function (a, b) {
        return b.savingsPercent - a.savingsPercent ||
            b.decadeSurgePercent - a.decadeSurgePercent;
    });
    var uniqueExtras = [];
    for (var _1 = 0, extras_1 = extras; _1 < extras_1.length; _1++) {
        var ex = extras_1[_1];
        var speciesWord = ex.product.toLowerCase().split(/\s+/)[0];
        if (!seenBaseSpecies.has(speciesWord)) {
            seenBaseSpecies.add(speciesWord);
            uniqueExtras.push(ex);
        }
    }
    var items = __spreadArray(__spreadArray([], selectedStaples, true), uniqueExtras, true).slice(0, 24)
        .sort(function (a, b) {
        return b.decadeSurgePercent - a.decadeSurgePercent ||
            a.product.localeCompare(b.product, 'es');
    });
    return {
        selectedRegion: resolvedRegion,
        items: items,
    };
}
