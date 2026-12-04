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
exports.formatMetricValue = formatMetricValue;
exports.formatShortDateEs = formatShortDateEs;
exports.formatMonthYearEs = formatMonthYearEs;
exports.mapSummaryToIndicators = mapSummaryToIndicators;
exports.calibrateYearlyBenchmarks = calibrateYearlyBenchmarks;
exports.computeCompoundInflation = computeCompoundInflation;
exports.mapIndicatorSeriesToHistory = mapIndicatorSeriesToHistory;
exports.mapSeriesToDateQuote = mapSeriesToDateQuote;
var cost_of_living_snapshot_1 = require("../fallback/cost-of-living.snapshot");
var clpFormatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});
var clpIntegerFormatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
});
var usdFormatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});
var numberFormatter = new Intl.NumberFormat('es-CL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});
var MONTHS_ES = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
];
var ORDERED_INDICATORS = [
    {
        key: 'uf',
        shortLabel: 'UF Hoy',
        category: 'Índice Reajustable',
        impactDescription: 'Termómetro diario del reajuste inflacionario acumulado en Chile.',
    },
    {
        key: 'dolar',
        shortLabel: 'Dólar Obs.',
        category: 'Divisa',
        impactDescription: 'Golpea directo a trigo, aceite, combustibles, plátano y carnes importadas.',
    },
    {
        key: 'utm',
        shortLabel: 'UTM',
        category: 'Índice Reajustable',
        impactDescription: 'Unidad tributaria reajustada mensualmente según el IPC del INE.',
    },
    {
        key: 'ipc',
        shortLabel: 'IPC Mensual',
        category: 'Inflación',
        impactDescription: 'Variación mensual oficial reportada por el INE (promedio general, no solo comida).',
    },
];
function formatMetricValue(value, unit, code) {
    var normalizedUnit = (unit || '').toLowerCase();
    if (normalizedUnit.includes('porcentaje')) {
        var sign = code === 'ipc' && value > 0 ? '+' : '';
        return "".concat(sign).concat(numberFormatter.format(value), "%");
    }
    if (normalizedUnit.includes('dólar') || normalizedUnit.includes('dolar')) {
        return usdFormatter.format(value);
    }
    if (code === 'utm') {
        return clpIntegerFormatter.format(Math.round(value));
    }
    return clpFormatter.format(value);
}
function formatShortDateEs(isoOrDate) {
    var _a;
    var parsed = new Date(isoOrDate);
    if (Number.isNaN(parsed.getTime())) {
        return isoOrDate;
    }
    var day = String(parsed.getUTCDate()).padStart(2, '0');
    var month = (_a = MONTHS_ES[parsed.getUTCMonth()]) !== null && _a !== void 0 ? _a : '';
    var year = parsed.getUTCFullYear();
    return "".concat(day, " ").concat(month, " ").concat(year);
}
function formatMonthYearEs(isoOrDate) {
    var _a;
    var parsed = new Date(isoOrDate);
    if (Number.isNaN(parsed.getTime())) {
        return isoOrDate;
    }
    var month = (_a = MONTHS_ES[parsed.getUTCMonth()]) !== null && _a !== void 0 ? _a : '';
    var year = parsed.getUTCFullYear();
    return "".concat(month, " ").concat(year);
}
function mapSummaryToIndicators(raw) {
    var results = [];
    for (var _i = 0, ORDERED_INDICATORS_1 = ORDERED_INDICATORS; _i < ORDERED_INDICATORS_1.length; _i++) {
        var descriptor = ORDERED_INDICATORS_1[_i];
        var node = raw[descriptor.key];
        if (!node || typeof node.valor !== 'number') {
            continue;
        }
        results.push({
            code: node.codigo || descriptor.key,
            name: node.nombre,
            shortLabel: descriptor.shortLabel,
            category: descriptor.category,
            value: node.valor,
            formattedValue: formatMetricValue(node.valor, node.unidad_medida, descriptor.key),
            unit: node.unidad_medida,
            updatedAt: node.fecha || raw.fecha,
            impactDescription: descriptor.impactDescription,
        });
    }
    return results;
}
function calibrateYearlyBenchmarks(rawSummary) {
    var _a, _b;
    var liveUf = (_a = rawSummary.uf) === null || _a === void 0 ? void 0 : _a.valor;
    var liveUsd = (_b = rawSummary.dolar) === null || _b === void 0 ? void 0 : _b.valor;
    return cost_of_living_snapshot_1.YEARLY_MACRO_BENCHMARKS.map(function (row, idx, arr) {
        if (idx !== arr.length - 1) {
            return __assign({}, row);
        }
        return __assign(__assign({}, row), { ufValue: typeof liveUf === 'number' && liveUf > 0 ? liveUf : row.ufValue, usdValue: typeof liveUsd === 'number' && liveUsd > 0 ? liveUsd : row.usdValue });
    });
}
function computeCompoundInflation(monthlyRatesPercent) {
    if (monthlyRatesPercent.length === 0) {
        return 0;
    }
    var factor = monthlyRatesPercent.reduce(function (acc, rate) { return acc * (1 + rate / 100); }, 1);
    return Number(((factor - 1) * 100).toFixed(2));
}
function mapIndicatorSeriesToHistory(rawSeries, source, providerLabel) {
    var _a, _b;
    var sortedDesc = __spreadArray([], ((_a = rawSeries.serie) !== null && _a !== void 0 ? _a : []), true).filter(function (p) { return typeof p.valor === 'number'; })
        .sort(function (a, b) { return new Date(b.fecha).getTime() - new Date(a.fecha).getTime(); })
        .slice(0, 30);
    var values = sortedDesc.map(function (p) { return p.valor; });
    var currentValue = (_b = values[0]) !== null && _b !== void 0 ? _b : 0;
    var min = values.length > 0 ? Math.min.apply(Math, values) : 0;
    var max = values.length > 0 ? Math.max.apply(Math, values) : 0;
    var average = values.length > 0
        ? Number((values.reduce(function (acc, v) { return acc + v; }, 0) / values.length).toFixed(2))
        : 0;
    var points = sortedDesc.map(function (point, index) {
        var olderPoint = sortedDesc[index + 1];
        var deltaFromPrev = olderPoint
            ? Number((point.valor - olderPoint.valor).toFixed(2))
            : null;
        return {
            isoDate: point.fecha,
            dateLabel: rawSeries.codigo === 'ipc' || rawSeries.codigo === 'utm'
                ? formatMonthYearEs(point.fecha)
                : formatShortDateEs(point.fecha),
            value: point.valor,
            formattedValue: formatMetricValue(point.valor, rawSeries.unidad_medida, rawSeries.codigo),
            deltaFromPrev: deltaFromPrev,
        };
    });
    return {
        code: rawSeries.codigo,
        name: rawSeries.nombre,
        unit: rawSeries.unidad_medida,
        source: source,
        providerLabel: providerLabel,
        currentValue: currentValue,
        formattedCurrentValue: formatMetricValue(currentValue, rawSeries.unidad_medida, rawSeries.codigo),
        min: min,
        max: max,
        average: average,
        formattedMin: formatMetricValue(min, rawSeries.unidad_medida, rawSeries.codigo),
        formattedMax: formatMetricValue(max, rawSeries.unidad_medida, rawSeries.codigo),
        formattedAverage: formatMetricValue(average, rawSeries.unidad_medida, rawSeries.codigo),
        points: points,
    };
}
function mapSeriesToDateQuote(rawSeries, requestedIsoDate, source) {
    var _a, _b, _c;
    var first = (_a = rawSeries.serie) === null || _a === void 0 ? void 0 : _a[0];
    var resolvedIso = (_b = first === null || first === void 0 ? void 0 : first.fecha) !== null && _b !== void 0 ? _b : requestedIsoDate;
    var val = (_c = first === null || first === void 0 ? void 0 : first.valor) !== null && _c !== void 0 ? _c : 0;
    return {
        code: rawSeries.codigo,
        name: rawSeries.nombre,
        requestedIsoDate: requestedIsoDate,
        resolvedDateLabel: formatShortDateEs(resolvedIso),
        value: val,
        formattedValue: formatMetricValue(val, rawSeries.unidad_medida, rawSeries.codigo),
        unit: rawSeries.unidad_medida,
        source: source,
    };
}
