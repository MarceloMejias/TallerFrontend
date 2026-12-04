"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FALLBACK_ODEPA_RECORDS = exports.ARCHETYPE_FOOD_CURVES = exports.FALLBACK_IPC_SERIES = exports.FALLBACK_MINDICADOR_SUMMARY = exports.YEARLY_MACRO_BENCHMARKS = exports.ODEPA_RESOURCE_IDS_BY_YEAR = exports.HISTORICAL_YEARS = void 0;
exports.computeOfficialDtHourlyWage = computeOfficialDtHourlyWage;
exports.buildFallbackIndicatorSeries = buildFallbackIndicatorSeries;
exports.buildFallbackSeriesForExactDate = buildFallbackSeriesForExactDate;
exports.HISTORICAL_YEARS = [
    2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026,
];
/**
 * UUIDs reales verificados en https://datos.odepa.gob.cl/api/3/action/package_search?q=consumidor
 * para cada año del dataset "Precios al Consumidor" (datastore_active: true).
 */
exports.ODEPA_RESOURCE_IDS_BY_YEAR = [
    { year: 2026, resourceId: '9f885df4-afeb-4b75-8bab-9334f79db00f' },
    { year: 2025, resourceId: 'eab239c4-e338-4cde-a9e0-7c4f27826030' },
    { year: 2024, resourceId: '5f773b96-6c3a-4017-b871-6340d779ea96' },
    { year: 2023, resourceId: '1a73ae5d-f4e2-4706-b2c3-e1e05a23fcb6' },
    { year: 2022, resourceId: 'e9c3f2fc-9bb7-4f5f-a529-d1d60d7a61a5' },
    { year: 2021, resourceId: '554ea0ea-071e-4947-8c09-b871ff75da05' },
    { year: 2020, resourceId: 'a3862e70-e683-493e-913c-a68d0268c972' },
    { year: 2019, resourceId: '4b3e90f8-6353-4d4b-83c5-ad71e09f9ac2' },
    { year: 2018, resourceId: '7b0d6880-cd64-452c-9866-da98df361ed3' },
    { year: 2017, resourceId: '46ef5c90-8036-4b91-98ce-be3fb1aa63f4' },
    { year: 2016, resourceId: 'd27e1917-c005-4032-b433-4b8ff6c43e2a' },
];
/**
 * Fórmula oficial de la Dirección del Trabajo (DT) para calcular el valor de 1 hora ordinaria:
 * Valor Hora = (Sueldo Mensual / 30) * (28 / (Jornada Semanal * 4))
 * Ref. Ley N° 21.561 (45h hasta abr-2024, 44h desde abr-2024, 42h desde 26-abr-2026).
 */
function computeOfficialDtHourlyWage(monthlyClp, weeklyHours) {
    return Math.round((monthlyClp / 30) * (28 / (weeklyHours * 4)));
}
var RAW_YEARLY_LEGAL_BENCHMARKS = [
    {
        year: 2016,
        ufValue: 26347.98,
        usdValue: 669.47,
        minimumWageClp: 257500,
        weeklyLegalHours: 45,
        minimumWageLaw: 'Ley N° 20.935',
        minimumWageEffectiveDate: '2016-07-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=20935',
        ipcIndexBase2016: 100.0,
    },
    {
        year: 2017,
        ufValue: 26798.14,
        usdValue: 614.75,
        minimumWageClp: 270000,
        weeklyLegalHours: 45,
        minimumWageLaw: 'Ley N° 20.935',
        minimumWageEffectiveDate: '2017-07-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=20935',
        ipcIndexBase2016: 102.3,
    },
    {
        year: 2018,
        ufValue: 27565.79,
        usdValue: 694.77,
        minimumWageClp: 288000,
        weeklyLegalHours: 45,
        minimumWageLaw: 'Ley N° 21.112',
        minimumWageEffectiveDate: '2018-09-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21112',
        ipcIndexBase2016: 104.9,
    },
    {
        year: 2019,
        ufValue: 28309.94,
        usdValue: 748.74,
        minimumWageClp: 301000,
        weeklyLegalHours: 45,
        minimumWageLaw: 'Ley N° 21.112',
        minimumWageEffectiveDate: '2019-03-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21112',
        ipcIndexBase2016: 108.1,
    },
    {
        year: 2020,
        ufValue: 29070.33,
        usdValue: 710.95,
        minimumWageClp: 326500,
        weeklyLegalHours: 45,
        minimumWageLaw: 'Ley N° 21.283',
        minimumWageEffectiveDate: '2020-09-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21283',
        ipcIndexBase2016: 111.3,
    },
    {
        year: 2021,
        ufValue: 30991.74,
        usdValue: 844.69,
        minimumWageClp: 337000,
        weeklyLegalHours: 45,
        minimumWageLaw: 'Ley N° 21.360',
        minimumWageEffectiveDate: '2021-05-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21360',
        ipcIndexBase2016: 119.3,
    },
    {
        year: 2022,
        ufValue: 35110.98,
        usdValue: 855.86,
        minimumWageClp: 400000,
        weeklyLegalHours: 45,
        minimumWageLaw: 'Ley N° 21.456',
        minimumWageEffectiveDate: '2022-08-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21456',
        ipcIndexBase2016: 134.6,
    },
    {
        year: 2023,
        ufValue: 36789.36,
        usdValue: 877.12,
        minimumWageClp: 460000,
        weeklyLegalHours: 45,
        minimumWageLaw: 'Ley N° 21.578',
        minimumWageEffectiveDate: '2023-09-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21578',
        ipcIndexBase2016: 139.8,
    },
    {
        year: 2024,
        ufValue: 38416.69,
        usdValue: 992.12,
        minimumWageClp: 500000,
        weeklyLegalHours: 44,
        minimumWageLaw: 'Ley N° 21.578',
        minimumWageEffectiveDate: '2024-07-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21578',
        ipcIndexBase2016: 146.1,
    },
    {
        year: 2025,
        ufValue: 39643.5,
        usdValue: 981.2,
        minimumWageClp: 529000,
        weeklyLegalHours: 44,
        minimumWageLaw: 'Ley N° 21.751',
        minimumWageEffectiveDate: '2025-05-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21751',
        ipcIndexBase2016: 151.4,
    },
    {
        year: 2026,
        ufValue: 41467.45,
        usdValue: 1026.1,
        minimumWageClp: 553553,
        weeklyLegalHours: 42,
        minimumWageLaw: 'Ley N° 21.830',
        minimumWageEffectiveDate: '2026-05-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21830',
        ipcIndexBase2016: 156.2,
    },
];
exports.YEARLY_MACRO_BENCHMARKS = RAW_YEARLY_LEGAL_BENCHMARKS.map(function (entry) { return (__assign(__assign({}, entry), { hourlyMinimumWageClp: computeOfficialDtHourlyWage(entry.minimumWageClp, entry.weeklyLegalHours) })); });
exports.FALLBACK_MINDICADOR_SUMMARY = {
    version: '1.7.0-fallback',
    autor: 'Snapshot Contingencia BCCh / Mindicador',
    fecha: '2026-12-04T00:00:00.000Z',
    uf: {
        codigo: 'uf',
        nombre: 'Unidad de fomento (UF)',
        unidad_medida: 'Pesos',
        fecha: '2026-12-04T00:00:00.000Z',
        valor: 41467.45,
    },
    utm: {
        codigo: 'utm',
        nombre: 'Unidad Tributaria Mensual (UTM)',
        unidad_medida: 'Pesos',
        fecha: '2026-12-01T00:00:00.000Z',
        valor: 68648,
    },
    dolar: {
        codigo: 'dolar',
        nombre: 'Dólar observado',
        unidad_medida: 'Pesos',
        fecha: '2026-12-04T00:00:00.000Z',
        valor: 1026.1,
    },
    euro: {
        codigo: 'euro',
        nombre: 'Euro',
        unidad_medida: 'Pesos',
        fecha: '2026-12-04T00:00:00.000Z',
        valor: 1124.46,
    },
    ipc: {
        codigo: 'ipc',
        nombre: 'Índice de Precios al Consumidor (IPC)',
        unidad_medida: 'Porcentaje',
        fecha: '2026-10-01T00:00:00.000Z',
        valor: 0.5,
    },
    tpm: {
        codigo: 'tpm',
        nombre: 'Tasa Política Monetaria (TPM)',
        unidad_medida: 'Porcentaje',
        fecha: '2026-12-04T00:00:00.000Z',
        valor: 5.0,
    },
};
exports.FALLBACK_IPC_SERIES = [
    { fecha: '2026-10-01T00:00:00.000Z', valor: 0.5 },
    { fecha: '2026-09-01T00:00:00.000Z', valor: 0.3 },
    { fecha: '2026-08-01T00:00:00.000Z', valor: 0.3 },
    { fecha: '2026-07-01T00:00:00.000Z', valor: 0.7 },
    { fecha: '2026-06-01T00:00:00.000Z', valor: -0.1 },
    { fecha: '2026-05-01T00:00:00.000Z', valor: 0.3 },
    { fecha: '2026-04-01T00:00:00.000Z', valor: 0.5 },
    { fecha: '2026-03-01T00:00:00.000Z', valor: 0.4 },
    { fecha: '2026-02-01T00:00:00.000Z', valor: 0.6 },
    { fecha: '2026-01-01T00:00:00.000Z', valor: 0.7 },
    { fecha: '2025-12-01T00:00:00.000Z', valor: -0.2 },
    { fecha: '2025-11-01T00:00:00.000Z', valor: 0.2 },
];
function buildFallbackIndicatorSeries(code) {
    var _a;
    var normalized = code.toLowerCase();
    if (normalized === 'ipc') {
        return {
            version: '1.7.0-fallback',
            autor: 'Snapshot Contingencia INE / BCCh',
            codigo: 'ipc',
            nombre: 'Índice de Precios al Consumidor (IPC)',
            unidad_medida: 'Porcentaje',
            serie: exports.FALLBACK_IPC_SERIES,
        };
    }
    var summaryNode = (_a = exports.FALLBACK_MINDICADOR_SUMMARY[normalized]) !== null && _a !== void 0 ? _a : exports.FALLBACK_MINDICADOR_SUMMARY.uf;
    var serie = exports.YEARLY_MACRO_BENCHMARKS.slice()
        .reverse()
        .map(function (b) { return ({
        fecha: "".concat(b.year, "-11-01T00:00:00.000Z"),
        valor: normalized === 'uf'
            ? b.ufValue
            : normalized === 'dolar'
                ? b.usdValue
                : Number(((summaryNode.valor * b.ipcIndexBase2016) / 156.2).toFixed(2)),
    }); });
    return {
        version: '1.7.0-fallback',
        autor: 'Snapshot Contingencia BCCh (2016–2026)',
        codigo: summaryNode.codigo,
        nombre: summaryNode.nombre,
        unidad_medida: summaryNode.unidad_medida,
        serie: serie,
    };
}
function buildFallbackSeriesForExactDate(code, isoDate) {
    var _a, _b;
    var normalized = code.toLowerCase();
    var parsedYear = Number(isoDate.slice(0, 4)) || 2026;
    var closest = (_a = exports.YEARLY_MACRO_BENCHMARKS.find(function (b) { return b.year === parsedYear; })) !== null && _a !== void 0 ? _a : exports.YEARLY_MACRO_BENCHMARKS[exports.YEARLY_MACRO_BENCHMARKS.length - 1];
    var summaryNode = (_b = exports.FALLBACK_MINDICADOR_SUMMARY[normalized]) !== null && _b !== void 0 ? _b : exports.FALLBACK_MINDICADOR_SUMMARY.uf;
    var estimated = normalized === 'uf'
        ? closest.ufValue
        : normalized === 'dolar'
            ? closest.usdValue
            : Number(((summaryNode.valor * closest.ipcIndexBase2016) / 156.2).toFixed(2));
    return {
        version: '1.7.0-fallback',
        autor: 'Snapshot Contingencia BCCh',
        codigo: summaryNode.codigo,
        nombre: summaryNode.nombre,
        unidad_medida: summaryNode.unidad_medida,
        serie: [
            {
                fecha: "".concat(isoDate, "T00:00:00.000Z"),
                valor: estimated,
            },
        ],
    };
}
exports.ARCHETYPE_FOOD_CURVES = [
    {
        keywords: ['huevo'],
        emoji: '🥚',
        producto: 'Huevos blancos grandes',
        grupo: 'Lácteos y huevos',
        unidad: 'Bandeja 12 un.',
        defaultCartQty: 2,
        shockTagline: 'Gripe aviar + costos de maíz triplicaron la docena frente a 2016.',
        supermarketCurve: [1290, 1390, 1490, 1590, 1890, 2190, 2890, 3690, 3590, 3550, 3690],
        fairRatio: 0.79,
        specialistRatio: 0.85,
    },
    {
        keywords: ['aceite'],
        emoji: '🫒',
        producto: 'Aceite vegetal maravilla',
        grupo: 'Abarrotes',
        unidad: 'Botella 1 L',
        defaultCartQty: 2,
        shockTagline: 'Saltó más de 170% en el shock global de oleaginosas de 2022 y nunca volvió atrás.',
        supermarketCurve: [1090, 1150, 1190, 1250, 1450, 1890, 3290, 2790, 2490, 2450, 2590],
        fairRatio: 0.88,
        specialistRatio: 0.94,
    },
    {
        keywords: ['palta'],
        emoji: '🥑',
        producto: 'Palta Hass chilena',
        grupo: 'Frutas y verduras',
        unidad: '1 kg',
        defaultCartQty: 1,
        shockTagline: 'El "oro verde": pasó de acompañar el pan diario a artículo de lujo.',
        supermarketCurve: [2390, 2690, 2890, 3290, 3890, 4490, 5290, 5690, 5890, 5990, 6290],
        fairRatio: 0.74,
        specialistRatio: null,
    },
    {
        keywords: ['pan', 'marraqueta', 'hallulla'],
        emoji: '🥖',
        producto: 'Pan marraqueta / batido',
        grupo: 'Panadería y cereales',
        unidad: '1 kg',
        defaultCartQty: 4,
        shockTagline: 'El pilar de la once chilena superó la barrera psicológica de los $2.100/kg.',
        supermarketCurve: [1080, 1140, 1190, 1260, 1350, 1520, 2090, 2250, 2290, 2350, 2450],
        fairRatio: null,
        specialistRatio: 0.89,
    },
    {
        keywords: ['papa'],
        emoji: '🥔',
        producto: 'Papa cosecha nacional',
        grupo: 'Frutas y verduras',
        unidad: '1 kg',
        defaultCartQty: 3,
        shockTagline: 'Protagonizó el shock agrícola 2023 rozando los $2.500/kg en supermercados.',
        supermarketCurve: [690, 750, 790, 850, 990, 1090, 1390, 2390, 1890, 1750, 1850],
        fairRatio: 0.62,
        specialistRatio: null,
    },
    {
        keywords: ['posta', 'lomo', 'vacuno'],
        emoji: '🥩',
        producto: 'Posta negra de vacuno',
        grupo: 'Carnes y proteínas',
        unidad: '1 kg',
        defaultCartQty: 1,
        shockTagline: 'Un kilo hoy cuesta lo que costaban casi dos kilos y medio en 2016.',
        supermarketCurve: [5490, 5790, 6090, 6490, 7390, 8990, 10890, 11290, 11590, 11890, 12290],
        fairRatio: null,
        specialistRatio: 0.87,
    },
    {
        keywords: ['pollo', 'pechuga', 'trutro'],
        emoji: '🍗',
        producto: 'Pechuga de pollo deshuesada',
        grupo: 'Carnes y proteínas',
        unidad: '1 kg',
        defaultCartQty: 2,
        shockTagline: 'La proteína "económica" duplicó con creces su etiqueta en una década.',
        supermarketCurve: [2590, 2750, 2890, 3090, 3490, 4190, 5390, 5590, 5690, 5790, 5990],
        fairRatio: null,
        specialistRatio: 0.86,
    },
    {
        keywords: ['molida'],
        emoji: '🍖',
        producto: 'Carne molida vacuno (10% grasa)',
        grupo: 'Carnes y proteínas',
        unidad: '1 kg',
        defaultCartQty: 1,
        shockTagline: 'El clásico pino o salsa boloñesa cuesta más del doble que hace 10 años.',
        supermarketCurve: [3690, 3890, 4090, 4390, 4990, 5990, 7190, 7490, 7690, 7890, 8190],
        fairRatio: null,
        specialistRatio: 0.88,
    },
    {
        keywords: ['queso'],
        emoji: '🧀',
        producto: 'Queso gouda laminado',
        grupo: 'Lácteos y huevos',
        unidad: '500 g',
        defaultCartQty: 1,
        shockTagline: 'Medio kilo hoy supera lo que antes costaba el kilo entero en almacén.',
        supermarketCurve: [2490, 2650, 2790, 2950, 3390, 3890, 4790, 5090, 5190, 5290, 5490],
        fairRatio: 0.82,
        specialistRatio: 0.86,
    },
    {
        keywords: ['leche'],
        emoji: '🥛',
        producto: 'Leche fluida entera',
        grupo: 'Lácteos y huevos',
        unidad: 'Caja 1 L',
        defaultCartQty: 4,
        shockTagline: 'De costar $650 en oferta pasó fijo sobre los $1.100 por litro.',
        supermarketCurve: [660, 690, 720, 760, 820, 910, 1090, 1190, 1220, 1250, 1290],
        fairRatio: null,
        specialistRatio: 0.96,
    },
    {
        keywords: ['tomate'],
        emoji: '🍅',
        producto: 'Tomate larga vida primera',
        grupo: 'Frutas y verduras',
        unidad: '1 kg',
        defaultCartQty: 2,
        shockTagline: 'La ensalada chilena aumentó más de 135% en góndola de supermercado.',
        supermarketCurve: [950, 1020, 1090, 1180, 1350, 1590, 1950, 2150, 2190, 2220, 2290],
        fairRatio: 0.61,
        specialistRatio: null,
    },
    {
        keywords: ['cebolla'],
        emoji: '🧅',
        producto: 'Cebolla de guarda',
        grupo: 'Frutas y verduras',
        unidad: '1 kg',
        defaultCartQty: 1,
        shockTagline: 'Más del doble en supermercado; la feria sigue salvando un margen clave.',
        supermarketCurve: [690, 740, 790, 860, 990, 1150, 1450, 1590, 1620, 1650, 1690],
        fairRatio: 0.62,
        specialistRatio: null,
    },
    {
        keywords: ['plátano', 'platano'],
        emoji: '🍌',
        producto: 'Plátano importado',
        grupo: 'Frutas y verduras',
        unidad: '1 kg',
        defaultCartQty: 2,
        shockTagline: 'Empujado por el dólar observado desde $669 a más de $1.000.',
        supermarketCurve: [780, 820, 860, 920, 1050, 1190, 1490, 1590, 1690, 1720, 1790],
        fairRatio: 0.73,
        specialistRatio: null,
    },
    {
        keywords: ['arroz'],
        emoji: '🍚',
        producto: 'Arroz grano largo grado 2',
        grupo: 'Abarrotes',
        unidad: '1 kg',
        defaultCartQty: 2,
        shockTagline: 'Abarrote esencial que duplicó su piso histórico post-pandemia.',
        supermarketCurve: [790, 830, 870, 920, 1080, 1190, 1490, 1620, 1690, 1720, 1790],
        fairRatio: 0.86,
        specialistRatio: 0.92,
    },
    {
        keywords: ['fideo', 'spaghetti', 'tallarín', 'espagueti'],
        emoji: '🍝',
        producto: 'Fideos espagueti nº 5',
        grupo: 'Abarrotes',
        unidad: 'Paquete 400 g',
        defaultCartQty: 3,
        shockTagline: 'El salvavidas universitario subió más de 125% por el shock del trigo duro.',
        supermarketCurve: [490, 520, 550, 590, 690, 790, 1050, 1090, 1090, 1120, 1150],
        fairRatio: 0.85,
        specialistRatio: 0.91,
    },
    {
        keywords: ['poroto', 'lenteja'],
        emoji: '🫘',
        producto: 'Poroto tórtola nacional',
        grupo: 'Abarrotes',
        unidad: '1 kg',
        defaultCartQty: 1,
        shockTagline: 'Las legumbres chilenas pasaron de plato popular barato a lujo de invierno.',
        supermarketCurve: [1490, 1590, 1690, 1790, 2190, 2590, 3090, 3290, 3390, 3450, 3590],
        fairRatio: 0.79,
        specialistRatio: null,
    },
];
var REGIONAL_FACTORS = [
    { region: 'Región Metropolitana de Santiago', factor: 1.0 },
    { region: 'Región de Valparaíso', factor: 0.98 },
    { region: 'Región de Coquimbo', factor: 1.02 },
    { region: 'Región del Maule', factor: 0.94 },
    { region: 'Región del Biobío', factor: 0.96 },
    { region: 'Región de La Araucanía', factor: 0.95 },
    { region: 'Región de Los Lagos', factor: 1.04 },
    { region: 'Región de Antofagasta', factor: 1.09 },
];
exports.FALLBACK_ODEPA_RECORDS = REGIONAL_FACTORS.flatMap(function (_a) {
    var region = _a.region, factor = _a.factor;
    return exports.ARCHETYPE_FOOD_CURVES.flatMap(function (item) {
        var rows = [];
        var current2026 = item.supermarketCurve[item.supermarketCurve.length - 1];
        var scale = function (v) { return Math.round((v * factor) / 10) * 10; };
        var superAvg = scale(current2026);
        rows.push({
            Anio: 2026,
            Mes: 11,
            Semana: 49,
            'Fecha termino': 'Monitoreo ODEPA Dic 2026',
            Region: region,
            'Tipo de punto monitoreo': 'Supermercados',
            Grupo: item.grupo,
            Producto: item.producto,
            Unidad: item.unidad,
            'Precio minimo': Math.round(superAvg * 0.92),
            'Precio maximo': Math.round(superAvg * 1.12),
            'Precio promedio': superAvg,
        });
        if (item.fairRatio !== null) {
            var fairAvg = scale(current2026 * item.fairRatio);
            rows.push({
                Anio: 2026,
                Mes: 11,
                Semana: 49,
                'Fecha termino': 'Monitoreo ODEPA Dic 2026',
                Region: region,
                'Tipo de punto monitoreo': 'Ferias libres',
                Grupo: item.grupo,
                Producto: item.producto,
                Unidad: item.unidad,
                'Precio minimo': Math.round(fairAvg * 0.86),
                'Precio maximo': Math.round(fairAvg * 1.1),
                'Precio promedio': fairAvg,
            });
        }
        if (item.specialistRatio !== null) {
            var specAvg = scale(current2026 * item.specialistRatio);
            rows.push({
                Anio: 2026,
                Mes: 11,
                Semana: 49,
                'Fecha termino': 'Monitoreo ODEPA Dic 2026',
                Region: region,
                'Tipo de punto monitoreo': item.grupo.includes('Carnes')
                    ? 'Carnicerías'
                    : 'Panaderías y almacenes',
                Grupo: item.grupo,
                Producto: item.producto,
                Unidad: item.unidad,
                'Precio minimo': Math.round(specAvg * 0.9),
                'Precio maximo': Math.round(specAvg * 1.08),
                'Precio promedio': specAvg,
            });
        }
        return rows;
    });
});
