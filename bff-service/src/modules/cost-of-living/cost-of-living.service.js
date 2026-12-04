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
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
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
exports.CostOfLivingService = void 0;
var common_1 = require("@nestjs/common");
var rxjs_1 = require("rxjs");
var cost_of_living_snapshot_1 = require("./fallback/cost-of-living.snapshot");
var indicators_mapper_1 = require("./mapper/indicators.mapper");
var odepa_prices_mapper_1 = require("./mapper/odepa-prices.mapper");
var ALLOWED_INDICATOR_CODES = new Set([
    'uf',
    'utm',
    'dolar',
    'euro',
    'ipc',
    'tpm',
]);
var INDICATOR_BASE_URLS = [
    { label: 'Findic.cl (BCCh / INE)', baseUrl: 'https://findic.cl/api' },
    { label: 'Mindicador.cl (BCCh / INE)', baseUrl: 'https://mindicador.cl/api' },
];
var ODEPA_ACTION_BASE = 'https://datos.odepa.gob.cl/api/3/action';
var CACHE_TTL_MS = 10 * 60 * 1000;
var CostOfLivingService = function () {
    var _classDecorators = [(0, common_1.Injectable)()];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var CostOfLivingService = _classThis = /** @class */ (function () {
        function CostOfLivingService_1(httpService) {
            this.httpService = httpService;
            this.logger = new common_1.Logger(CostOfLivingService.name);
            this.requestHeaders = {
                Accept: 'application/json',
                'User-Agent': 'CarritoInflacionCL-BFF/2.0 (UTFSM-TallerFrontend)',
            };
            this.summaryCache = null;
            this.odepaResourceIdCache = null;
            this.odepaRecordsCache = new Map();
        }
        CostOfLivingService_1.prototype.getOverview = function (region_1) {
            return __awaiter(this, arguments, void 0, function (region, forceRefresh) {
                var targetRegion, _a, summaryResult, odepaResult, indicators, yearlyBenchmarks, availableRegions, _b, selectedRegion, foodPrices, warnings, isDegraded;
                if (forceRefresh === void 0) { forceRefresh = false; }
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            targetRegion = (region === null || region === void 0 ? void 0 : region.trim()) || 'Región de Valparaíso';
                            if (forceRefresh) {
                                this.clearCaches();
                            }
                            return [4 /*yield*/, Promise.all([
                                    this.fetchIndicatorsSummary(),
                                    this.fetchOdepaConsumerRecords(targetRegion),
                                ])];
                        case 1:
                            _a = _c.sent(), summaryResult = _a[0], odepaResult = _a[1];
                            indicators = (0, indicators_mapper_1.mapSummaryToIndicators)(summaryResult.raw);
                            yearlyBenchmarks = (0, indicators_mapper_1.calibrateYearlyBenchmarks)(summaryResult.raw);
                            availableRegions = (0, odepa_prices_mapper_1.extractAvailableRegions)(odepaResult.allRegionsSource);
                            _b = (0, odepa_prices_mapper_1.mapOdepaRecordsToFoodPrices)(odepaResult.records, targetRegion), selectedRegion = _b.selectedRegion, foodPrices = _b.items;
                            warnings = [];
                            if (summaryResult.source === 'fallback') {
                                warnings.push('Indicadores BCCh/INE servidos desde snapshot resiliente del BFF por timeout en API externa.');
                            }
                            if (odepaResult.source === 'fallback') {
                                warnings.push('Precios ODEPA servidos desde snapshot histórico 2016–2026 del BFF por latencia en portal CKAN.');
                            }
                            isDegraded = summaryResult.source === 'fallback' || odepaResult.source === 'fallback';
                            return [2 /*return*/, {
                                    selectedRegion: selectedRegion,
                                    availableRegions: availableRegions.length > 0
                                        ? availableRegions
                                        : (0, odepa_prices_mapper_1.extractAvailableRegions)(cost_of_living_snapshot_1.FALLBACK_ODEPA_RECORDS),
                                    availableYears: cost_of_living_snapshot_1.HISTORICAL_YEARS,
                                    indicators: indicators,
                                    yearlyBenchmarks: yearlyBenchmarks,
                                    foodPrices: foodPrices,
                                    status: {
                                        indicatorsSource: summaryResult.source,
                                        indicatorsProvider: summaryResult.providerLabel,
                                        ipcSource: summaryResult.source,
                                        odepaSource: odepaResult.source,
                                        isDegraded: isDegraded,
                                        warnings: warnings,
                                        fetchedAt: new Date().toISOString(),
                                    },
                                }];
                    }
                });
            });
        };
        CostOfLivingService_1.prototype.getIndicatorHistory = function (code) {
            return __awaiter(this, void 0, void 0, function () {
                var normalized, _i, INDICATOR_BASE_URLS_1, provider, response, err_1, fallbackRaw;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            normalized = (code || '').trim().toLowerCase();
                            if (!ALLOWED_INDICATOR_CODES.has(normalized)) {
                                throw new common_1.BadRequestException("C\u00F3digo de indicador no soportado: \"".concat(code, "\"."));
                            }
                            _i = 0, INDICATOR_BASE_URLS_1 = INDICATOR_BASE_URLS;
                            _a.label = 1;
                        case 1:
                            if (!(_i < INDICATOR_BASE_URLS_1.length)) return [3 /*break*/, 6];
                            provider = INDICATOR_BASE_URLS_1[_i];
                            _a.label = 2;
                        case 2:
                            _a.trys.push([2, 4, , 5]);
                            return [4 /*yield*/, (0, rxjs_1.firstValueFrom)(this.httpService.get("".concat(provider.baseUrl, "/").concat(normalized), {
                                    headers: this.requestHeaders,
                                    timeout: 4500,
                                }))];
                        case 3:
                            response = _a.sent();
                            if (response.data &&
                                Array.isArray(response.data.serie) &&
                                response.data.serie.length > 0) {
                                return [2 /*return*/, (0, indicators_mapper_1.mapIndicatorSeriesToHistory)(response.data, 'live', provider.label)];
                            }
                            return [3 /*break*/, 5];
                        case 4:
                            err_1 = _a.sent();
                            this.logger.warn("Fallo al consultar historial \"".concat(normalized, "\" en ").concat(provider.baseUrl, ": ").concat(err_1.message));
                            return [3 /*break*/, 5];
                        case 5:
                            _i++;
                            return [3 /*break*/, 1];
                        case 6:
                            fallbackRaw = (0, cost_of_living_snapshot_1.buildFallbackIndicatorSeries)(normalized);
                            return [2 /*return*/, (0, indicators_mapper_1.mapIndicatorSeriesToHistory)(fallbackRaw, 'fallback', 'Snapshot Resiliente BFF (2016–2026)')];
                    }
                });
            });
        };
        CostOfLivingService_1.prototype.getIndicatorByDate = function (code, isoDate) {
            return __awaiter(this, void 0, void 0, function () {
                var normalized, cleanIso, _a, yyyy, mm, dd, ddMmYyyy, _i, INDICATOR_BASE_URLS_2, provider, response, err_2, fallbackRaw;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            normalized = (code || '').trim().toLowerCase();
                            if (!ALLOWED_INDICATOR_CODES.has(normalized)) {
                                throw new common_1.BadRequestException("C\u00F3digo de indicador inv\u00E1lido: \"".concat(code, "\"."));
                            }
                            cleanIso = isoDate && /^\d{4}-\d{2}-\d{2}$/.test(isoDate.trim())
                                ? isoDate.trim()
                                : new Date().toISOString().slice(0, 10);
                            _a = cleanIso.split('-'), yyyy = _a[0], mm = _a[1], dd = _a[2];
                            ddMmYyyy = normalized === 'utm' || normalized === 'ipc'
                                ? "01-".concat(mm, "-").concat(yyyy)
                                : "".concat(dd, "-").concat(mm, "-").concat(yyyy);
                            _i = 0, INDICATOR_BASE_URLS_2 = INDICATOR_BASE_URLS;
                            _b.label = 1;
                        case 1:
                            if (!(_i < INDICATOR_BASE_URLS_2.length)) return [3 /*break*/, 6];
                            provider = INDICATOR_BASE_URLS_2[_i];
                            _b.label = 2;
                        case 2:
                            _b.trys.push([2, 4, , 5]);
                            return [4 /*yield*/, (0, rxjs_1.firstValueFrom)(this.httpService.get("".concat(provider.baseUrl, "/").concat(normalized, "/").concat(ddMmYyyy), {
                                    headers: this.requestHeaders,
                                    timeout: 4500,
                                }))];
                        case 3:
                            response = _b.sent();
                            if (response.data &&
                                Array.isArray(response.data.serie) &&
                                response.data.serie.length > 0) {
                                return [2 /*return*/, (0, indicators_mapper_1.mapSeriesToDateQuote)(response.data, cleanIso, 'live')];
                            }
                            return [3 /*break*/, 5];
                        case 4:
                            err_2 = _b.sent();
                            this.logger.warn("Fallo al consultar \"".concat(normalized, "\" en fecha ").concat(ddMmYyyy, " (").concat(provider.baseUrl, "): ").concat(err_2.message));
                            return [3 /*break*/, 5];
                        case 5:
                            _i++;
                            return [3 /*break*/, 1];
                        case 6:
                            fallbackRaw = (0, cost_of_living_snapshot_1.buildFallbackSeriesForExactDate)(normalized, cleanIso);
                            return [2 /*return*/, (0, indicators_mapper_1.mapSeriesToDateQuote)(fallbackRaw, cleanIso, 'fallback')];
                    }
                });
            });
        };
        CostOfLivingService_1.prototype.getFoodPricesByRegion = function (region) {
            return __awaiter(this, void 0, void 0, function () {
                var targetRegion, odepaResult, _a, selectedRegion, items;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            targetRegion = (region === null || region === void 0 ? void 0 : region.trim()) || 'Región de Valparaíso';
                            return [4 /*yield*/, this.fetchOdepaConsumerRecords(targetRegion)];
                        case 1:
                            odepaResult = _b.sent();
                            _a = (0, odepa_prices_mapper_1.mapOdepaRecordsToFoodPrices)(odepaResult.records, targetRegion), selectedRegion = _a.selectedRegion, items = _a.items;
                            return [2 /*return*/, {
                                    selectedRegion: selectedRegion,
                                    source: odepaResult.source,
                                    items: items,
                                }];
                    }
                });
            });
        };
        CostOfLivingService_1.prototype.getSourcesCatalog = function () {
            return {
                sources: [
                    {
                        id: 'odepa-ckan',
                        name: 'ODEPA — Precios al Consumidor (Portal Datos Abiertos)',
                        institution: 'Oficina de Estudios y Políticas Agrarias (Ministerio de Agricultura)',
                        accessType: 'API CKAN Datastore Pública',
                        officialPortalUrl: 'https://datos.odepa.gob.cl/dataset/precios-consumidor',
                        upstreamExampleUrl: 'https://datos.odepa.gob.cl/api/3/action/datastore_search?resource_id=9f885df4-afeb-4b75-8bab-9334f79db00f&sort=_id%20desc&limit=5',
                        bffRoute: '/api/cost-of-living/sources/probe?target=odepa-datastore',
                        description: 'Monitoreo semanal oficial de precios mínimo, máximo y promedio (con IVA) en supermercados, ferias libres, panaderías y carnicerías de Chile (tablas activas 2008–2026).',
                    },
                    {
                        id: 'bcch-findic-mindicador',
                        name: 'Series Banco Central de Chile & INE (vía Findic / Mindicador)',
                        institution: 'Banco Central de Chile (BCCh) e Instituto Nacional de Estadísticas (INE)',
                        accessType: 'API REST JSON Pública',
                        officialPortalUrl: 'https://findic.cl/',
                        upstreamExampleUrl: 'https://findic.cl/api/',
                        bffRoute: '/api/cost-of-living/sources/probe?target=bcch-summary',
                        description: 'Expone sin API Key las series oficiales del Banco Central (UF diaria, Dólar Observado, UTM, TPM) y la variación mensual del IPC publicada por el INE.',
                    },
                    {
                        id: 'bcn-leychile-dt',
                        name: 'Ingreso Mínimo Mensual y Jornada Ordinaria Legal',
                        institution: 'Biblioteca del Congreso Nacional (LeyChile) y Dirección del Trabajo (DT)',
                        accessType: 'Normativa Legal Oficial (BCN / DT)',
                        officialPortalUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21830',
                        upstreamExampleUrl: 'https://www.dt.gob.cl/legislacion/1624/w3-article-60141.html',
                        bffRoute: '/api/cost-of-living/sources',
                        description: 'El sueldo mínimo en Chile no es una cotización de mercado sino un monto fijado por Ley de la República. Actualmente rige la Ley N° 21.830 ($553.553 desde el 01-05-2026) con jornada ordinaria de 42 horas semanales (Ley N° 21.561 desde el 26-04-2026).',
                    },
                ],
                minimumWageAuditTable: cost_of_living_snapshot_1.YEARLY_MACRO_BENCHMARKS,
                odepaResourcesByYear: cost_of_living_snapshot_1.ODEPA_RESOURCE_IDS_BY_YEAR,
                dtHourlyFormulaExplanation: 'Fórmula oficial Dirección del Trabajo (DT): Valor Hora Ordinaria = (Ingreso Mínimo Mensual / 30) × (28 / (Jornada Semanal × 4)). Con $553.553 (Ley 21.830) y 42h semanales (Ley 21.561): ($553.553 / 30) × (28 / 168) = $3.075 por hora ordinaria.',
            };
        };
        CostOfLivingService_1.prototype.probeExternalSource = function (options) {
            return __awaiter(this, void 0, void 0, function () {
                var startMs, safeLimit, targetRegion, targetCode, safeCode, upstreamUrl, resp, pkg, err_3, chosenYear_1, resourceEntry, filtersJson, upstreamUrl, resp, rawRecords, mapped_1, err_4, fallbackSlice, mapped_2, _i, INDICATOR_BASE_URLS_3, provider, summaryUrl, resp, _a, cleanIso, _b, yyyy, mm, dd, ddMmYyyy, _c, INDICATOR_BASE_URLS_4, provider, url, resp, _d, fallbackRaw_1, _e, INDICATOR_BASE_URLS_5, provider, url, resp, mapped_3, _f, fallbackRaw, mapped;
                var _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5;
                return __generator(this, function (_6) {
                    switch (_6.label) {
                        case 0:
                            startMs = Date.now();
                            safeLimit = Math.min(25, Math.max(1, (_g = options.limit) !== null && _g !== void 0 ? _g : 5));
                            targetRegion = ((_h = options.region) === null || _h === void 0 ? void 0 : _h.trim()) || 'Región de Valparaíso';
                            targetCode = (options.code || 'uf').trim().toLowerCase();
                            safeCode = ALLOWED_INDICATOR_CODES.has(targetCode) ? targetCode : 'uf';
                            if (!(options.target === 'odepa-packages')) return [3 /*break*/, 4];
                            upstreamUrl = "".concat(ODEPA_ACTION_BASE, "/package_search?q=consumidor&rows=2");
                            _6.label = 1;
                        case 1:
                            _6.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, (0, rxjs_1.firstValueFrom)(this.httpService.get("".concat(ODEPA_ACTION_BASE, "/package_search"), {
                                    params: { q: 'consumidor', rows: 2 },
                                    headers: this.requestHeaders,
                                    timeout: 7000,
                                }))];
                        case 2:
                            resp = _6.sent();
                            pkg = (_l = (_k = (_j = resp.data) === null || _j === void 0 ? void 0 : _j.result) === null || _k === void 0 ? void 0 : _k.results) === null || _l === void 0 ? void 0 : _l[0];
                            return [2 /*return*/, {
                                    target: 'odepa-packages',
                                    bffEndpoint: '/api/cost-of-living/sources/probe?target=odepa-packages',
                                    upstreamUrl: upstreamUrl,
                                    sourceMode: 'live',
                                    httpStatus: resp.status,
                                    latencyMs: Date.now() - startMs,
                                    checkedAt: new Date().toISOString(),
                                    note: "Paquete \"".concat((_m = pkg === null || pkg === void 0 ? void 0 : pkg.title) !== null && _m !== void 0 ? _m : pkg === null || pkg === void 0 ? void 0 : pkg.name, "\" descubierto en vivo con ").concat((_p = (_o = pkg === null || pkg === void 0 ? void 0 : pkg.resources) === null || _o === void 0 ? void 0 : _o.length) !== null && _p !== void 0 ? _p : 0, " recursos anuales CKAN."),
                                    rawExternalSample: {
                                        success: (_q = resp.data) === null || _q === void 0 ? void 0 : _q.success,
                                        packageName: pkg === null || pkg === void 0 ? void 0 : pkg.name,
                                        resourcesPreview: ((_r = pkg === null || pkg === void 0 ? void 0 : pkg.resources) !== null && _r !== void 0 ? _r : []).slice(0, 6).map(function (r) { return ({
                                            id: r.id,
                                            name: r.name,
                                            format: r.format,
                                            datastore_active: r.datastore_active,
                                        }); }),
                                    },
                                    mappedClientSample: cost_of_living_snapshot_1.ODEPA_RESOURCE_IDS_BY_YEAR.slice(0, 6),
                                }];
                        case 3:
                            err_3 = _6.sent();
                            return [2 /*return*/, {
                                    target: 'odepa-packages',
                                    bffEndpoint: '/api/cost-of-living/sources/probe?target=odepa-packages',
                                    upstreamUrl: upstreamUrl,
                                    sourceMode: 'fallback',
                                    httpStatus: 503,
                                    latencyMs: Date.now() - startMs,
                                    checkedAt: new Date().toISOString(),
                                    note: "Portal CKAN sin respuesta (".concat(err_3.message, "); mostrando cat\u00E1logo UUID de respaldo."),
                                    rawExternalSample: { success: false, error: err_3.message },
                                    mappedClientSample: cost_of_living_snapshot_1.ODEPA_RESOURCE_IDS_BY_YEAR,
                                }];
                        case 4:
                            if (!(options.target === 'odepa-datastore')) return [3 /*break*/, 8];
                            chosenYear_1 = (_s = options.year) !== null && _s !== void 0 ? _s : 2026;
                            resourceEntry = (_t = cost_of_living_snapshot_1.ODEPA_RESOURCE_IDS_BY_YEAR.find(function (r) { return r.year === chosenYear_1; })) !== null && _t !== void 0 ? _t : cost_of_living_snapshot_1.ODEPA_RESOURCE_IDS_BY_YEAR[0];
                            filtersJson = JSON.stringify({ Region: targetRegion });
                            upstreamUrl = "".concat(ODEPA_ACTION_BASE, "/datastore_search?resource_id=").concat(resourceEntry.resourceId, "&filters=").concat(encodeURIComponent(filtersJson), "&sort=_id%20desc&limit=").concat(safeLimit);
                            _6.label = 5;
                        case 5:
                            _6.trys.push([5, 7, , 8]);
                            return [4 /*yield*/, (0, rxjs_1.firstValueFrom)(this.httpService.get("".concat(ODEPA_ACTION_BASE, "/datastore_search"), {
                                    params: {
                                        resource_id: resourceEntry.resourceId,
                                        filters: filtersJson,
                                        sort: '_id desc',
                                        limit: Math.max(safeLimit, 60),
                                    },
                                    headers: this.requestHeaders,
                                    timeout: 8000,
                                }))];
                        case 6:
                            resp = _6.sent();
                            rawRecords = (_w = (_v = (_u = resp.data) === null || _u === void 0 ? void 0 : _u.result) === null || _v === void 0 ? void 0 : _v.records) !== null && _w !== void 0 ? _w : [];
                            mapped_1 = (0, odepa_prices_mapper_1.mapOdepaRecordsToFoodPrices)(rawRecords, targetRegion);
                            return [2 /*return*/, {
                                    target: 'odepa-datastore',
                                    bffEndpoint: "/api/cost-of-living/sources/probe?target=odepa-datastore&year=".concat(resourceEntry.year, "&region=").concat(encodeURIComponent(targetRegion), "&limit=").concat(safeLimit),
                                    upstreamUrl: upstreamUrl,
                                    sourceMode: 'live',
                                    httpStatus: resp.status,
                                    latencyMs: Date.now() - startMs,
                                    checkedAt: new Date().toISOString(),
                                    note: "Consulta CKAN a\u00F1o ".concat(resourceEntry.year, " exitosa (").concat((_0 = (_z = (_y = (_x = resp.data) === null || _x === void 0 ? void 0 : _x.result) === null || _y === void 0 ? void 0 : _y.total) === null || _z === void 0 ? void 0 : _z.toLocaleString('es-CL')) !== null && _0 !== void 0 ? _0 : 'N/D', " filas totales en ese recurso). Observa c\u00F3mo el Mapper limpia pipes \"|\" y unidades \"$/kilo\"."),
                                    rawExternalSample: rawRecords.slice(0, safeLimit),
                                    mappedClientSample: mapped_1.items.slice(0, safeLimit).map(function (i) { return ({
                                        product: i.product,
                                        unit: i.unit,
                                        category: i.category,
                                        supermarketAvg: i.supermarketAvg,
                                        fairAvg: i.fairAvg,
                                        bestChannel: i.bestChannel,
                                        capturedPeriod: i.capturedPeriod,
                                    }); }),
                                }];
                        case 7:
                            err_4 = _6.sent();
                            fallbackSlice = cost_of_living_snapshot_1.FALLBACK_ODEPA_RECORDS.filter(function (r) { return r.Region === targetRegion; }).slice(0, safeLimit);
                            mapped_2 = (0, odepa_prices_mapper_1.mapOdepaRecordsToFoodPrices)(fallbackSlice, targetRegion);
                            return [2 /*return*/, {
                                    target: 'odepa-datastore',
                                    bffEndpoint: "/api/cost-of-living/sources/probe?target=odepa-datastore&year=".concat(resourceEntry.year),
                                    upstreamUrl: upstreamUrl,
                                    sourceMode: 'fallback',
                                    httpStatus: 503,
                                    latencyMs: Date.now() - startMs,
                                    checkedAt: new Date().toISOString(),
                                    note: "Excepci\u00F3n controlada en BFF (".concat(err_4.message, "); respondiendo con snapshot estructurado."),
                                    rawExternalSample: fallbackSlice,
                                    mappedClientSample: mapped_2.items.slice(0, safeLimit),
                                }];
                        case 8:
                            if (!(options.target === 'bcch-summary')) return [3 /*break*/, 15];
                            _i = 0, INDICATOR_BASE_URLS_3 = INDICATOR_BASE_URLS;
                            _6.label = 9;
                        case 9:
                            if (!(_i < INDICATOR_BASE_URLS_3.length)) return [3 /*break*/, 14];
                            provider = INDICATOR_BASE_URLS_3[_i];
                            summaryUrl = provider.baseUrl.includes('findic.cl')
                                ? "".concat(provider.baseUrl, "/")
                                : provider.baseUrl;
                            _6.label = 10;
                        case 10:
                            _6.trys.push([10, 12, , 13]);
                            return [4 /*yield*/, (0, rxjs_1.firstValueFrom)(this.httpService.get(summaryUrl, {
                                    headers: this.requestHeaders,
                                    timeout: 5000,
                                }))];
                        case 11:
                            resp = _6.sent();
                            if ((_1 = resp.data) === null || _1 === void 0 ? void 0 : _1.uf) {
                                return [2 /*return*/, {
                                        target: 'bcch-summary',
                                        bffEndpoint: '/api/cost-of-living/sources/probe?target=bcch-summary',
                                        upstreamUrl: summaryUrl,
                                        sourceMode: 'live',
                                        httpStatus: resp.status,
                                        latencyMs: Date.now() - startMs,
                                        checkedAt: new Date().toISOString(),
                                        note: "Resumen diario BCCh/INE obtenido en vivo desde ".concat(provider.label, "."),
                                        rawExternalSample: {
                                            version: resp.data.version,
                                            autor: resp.data.autor,
                                            fecha: resp.data.fecha,
                                            uf: resp.data.uf,
                                            dolar: resp.data.dolar,
                                            utm: resp.data.utm,
                                            ipc: resp.data.ipc,
                                        },
                                        mappedClientSample: (0, indicators_mapper_1.mapSummaryToIndicators)(resp.data),
                                    }];
                            }
                            return [3 /*break*/, 13];
                        case 12:
                            _a = _6.sent();
                            return [3 /*break*/, 13];
                        case 13:
                            _i++;
                            return [3 /*break*/, 9];
                        case 14: return [2 /*return*/, {
                                target: 'bcch-summary',
                                bffEndpoint: '/api/cost-of-living/sources/probe?target=bcch-summary',
                                upstreamUrl: 'https://findic.cl/api/',
                                sourceMode: 'fallback',
                                httpStatus: 503,
                                latencyMs: Date.now() - startMs,
                                checkedAt: new Date().toISOString(),
                                note: 'Proveedores externos sin respuesta; sirviendo snapshot BCCh en el BFF.',
                                rawExternalSample: cost_of_living_snapshot_1.FALLBACK_MINDICADOR_SUMMARY,
                                mappedClientSample: (0, indicators_mapper_1.mapSummaryToIndicators)(cost_of_living_snapshot_1.FALLBACK_MINDICADOR_SUMMARY),
                            }];
                        case 15:
                            if (!(options.target === 'bcch-date')) return [3 /*break*/, 22];
                            cleanIso = options.date && /^\d{4}-\d{2}-\d{2}$/.test(options.date.trim())
                                ? options.date.trim()
                                : '2018-05-15';
                            _b = cleanIso.split('-'), yyyy = _b[0], mm = _b[1], dd = _b[2];
                            ddMmYyyy = safeCode === 'utm' || safeCode === 'ipc'
                                ? "01-".concat(mm, "-").concat(yyyy)
                                : "".concat(dd, "-").concat(mm, "-").concat(yyyy);
                            _c = 0, INDICATOR_BASE_URLS_4 = INDICATOR_BASE_URLS;
                            _6.label = 16;
                        case 16:
                            if (!(_c < INDICATOR_BASE_URLS_4.length)) return [3 /*break*/, 21];
                            provider = INDICATOR_BASE_URLS_4[_c];
                            url = "".concat(provider.baseUrl, "/").concat(safeCode, "/").concat(ddMmYyyy);
                            _6.label = 17;
                        case 17:
                            _6.trys.push([17, 19, , 20]);
                            return [4 /*yield*/, (0, rxjs_1.firstValueFrom)(this.httpService.get(url, {
                                    headers: this.requestHeaders,
                                    timeout: 5000,
                                }))];
                        case 18:
                            resp = _6.sent();
                            if ((_3 = (_2 = resp.data) === null || _2 === void 0 ? void 0 : _2.serie) === null || _3 === void 0 ? void 0 : _3.length) {
                                return [2 /*return*/, {
                                        target: 'bcch-date',
                                        bffEndpoint: "/api/cost-of-living/indicators/".concat(safeCode, "/by-date?date=").concat(cleanIso),
                                        upstreamUrl: url,
                                        sourceMode: 'live',
                                        httpStatus: resp.status,
                                        latencyMs: Date.now() - startMs,
                                        checkedAt: new Date().toISOString(),
                                        note: "Valor exacto por fecha hist\u00F3rica consultado en ".concat(provider.label, "."),
                                        rawExternalSample: resp.data,
                                        mappedClientSample: (0, indicators_mapper_1.mapSeriesToDateQuote)(resp.data, cleanIso, 'live'),
                                    }];
                            }
                            return [3 /*break*/, 20];
                        case 19:
                            _d = _6.sent();
                            return [3 /*break*/, 20];
                        case 20:
                            _c++;
                            return [3 /*break*/, 16];
                        case 21:
                            fallbackRaw_1 = (0, cost_of_living_snapshot_1.buildFallbackSeriesForExactDate)(safeCode, cleanIso);
                            return [2 /*return*/, {
                                    target: 'bcch-date',
                                    bffEndpoint: "/api/cost-of-living/indicators/".concat(safeCode, "/by-date?date=").concat(cleanIso),
                                    upstreamUrl: "https://findic.cl/api/".concat(safeCode, "/").concat(ddMmYyyy),
                                    sourceMode: 'fallback',
                                    httpStatus: 503,
                                    latencyMs: Date.now() - startMs,
                                    checkedAt: new Date().toISOString(),
                                    note: 'Fecha sin cotización hábil o proveedor sin respuesta; usando respaldo BFF.',
                                    rawExternalSample: fallbackRaw_1,
                                    mappedClientSample: (0, indicators_mapper_1.mapSeriesToDateQuote)(fallbackRaw_1, cleanIso, 'fallback'),
                                }];
                        case 22:
                            _e = 0, INDICATOR_BASE_URLS_5 = INDICATOR_BASE_URLS;
                            _6.label = 23;
                        case 23:
                            if (!(_e < INDICATOR_BASE_URLS_5.length)) return [3 /*break*/, 28];
                            provider = INDICATOR_BASE_URLS_5[_e];
                            url = "".concat(provider.baseUrl, "/").concat(safeCode);
                            _6.label = 24;
                        case 24:
                            _6.trys.push([24, 26, , 27]);
                            return [4 /*yield*/, (0, rxjs_1.firstValueFrom)(this.httpService.get(url, {
                                    headers: this.requestHeaders,
                                    timeout: 5000,
                                }))];
                        case 25:
                            resp = _6.sent();
                            if ((_5 = (_4 = resp.data) === null || _4 === void 0 ? void 0 : _4.serie) === null || _5 === void 0 ? void 0 : _5.length) {
                                mapped_3 = (0, indicators_mapper_1.mapIndicatorSeriesToHistory)(resp.data, 'live', provider.label);
                                return [2 /*return*/, {
                                        target: 'bcch-indicator',
                                        bffEndpoint: "/api/cost-of-living/indicators/".concat(safeCode),
                                        upstreamUrl: url,
                                        sourceMode: 'live',
                                        httpStatus: resp.status,
                                        latencyMs: Date.now() - startMs,
                                        checkedAt: new Date().toISOString(),
                                        note: "Serie hist\u00F3rica de \"".concat(safeCode.toUpperCase(), "\" obtenida en vivo (").concat(resp.data.serie.length, " puntos)."),
                                        rawExternalSample: __assign(__assign({}, resp.data), { serie: resp.data.serie.slice(0, safeLimit) }),
                                        mappedClientSample: __assign(__assign({}, mapped_3), { points: mapped_3.points.slice(0, safeLimit) }),
                                    }];
                            }
                            return [3 /*break*/, 27];
                        case 26:
                            _f = _6.sent();
                            return [3 /*break*/, 27];
                        case 27:
                            _e++;
                            return [3 /*break*/, 23];
                        case 28:
                            fallbackRaw = (0, cost_of_living_snapshot_1.buildFallbackIndicatorSeries)(safeCode);
                            mapped = (0, indicators_mapper_1.mapIndicatorSeriesToHistory)(fallbackRaw, 'fallback', 'Snapshot Resiliente BFF');
                            return [2 /*return*/, {
                                    target: 'bcch-indicator',
                                    bffEndpoint: "/api/cost-of-living/indicators/".concat(safeCode),
                                    upstreamUrl: "https://findic.cl/api/".concat(safeCode),
                                    sourceMode: 'fallback',
                                    httpStatus: 503,
                                    latencyMs: Date.now() - startMs,
                                    checkedAt: new Date().toISOString(),
                                    note: 'Sirviendo serie de respaldo desde el BFF.',
                                    rawExternalSample: __assign(__assign({}, fallbackRaw), { serie: fallbackRaw.serie.slice(0, safeLimit) }),
                                    mappedClientSample: __assign(__assign({}, mapped), { points: mapped.points.slice(0, safeLimit) }),
                                }];
                    }
                });
            });
        };
        CostOfLivingService_1.prototype.clearCaches = function () {
            this.summaryCache = null;
            this.odepaRecordsCache.clear();
        };
        CostOfLivingService_1.prototype.isFresh = function (entry) {
            return Boolean(entry && entry.expiresAt > Date.now());
        };
        CostOfLivingService_1.prototype.fetchIndicatorsSummary = function () {
            return __awaiter(this, void 0, void 0, function () {
                var _i, INDICATOR_BASE_URLS_6, provider, summaryUrl, response, result, err_5;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (this.isFresh(this.summaryCache)) {
                                return [2 /*return*/, this.summaryCache.data];
                            }
                            _i = 0, INDICATOR_BASE_URLS_6 = INDICATOR_BASE_URLS;
                            _a.label = 1;
                        case 1:
                            if (!(_i < INDICATOR_BASE_URLS_6.length)) return [3 /*break*/, 6];
                            provider = INDICATOR_BASE_URLS_6[_i];
                            _a.label = 2;
                        case 2:
                            _a.trys.push([2, 4, , 5]);
                            summaryUrl = provider.baseUrl.includes('findic.cl')
                                ? "".concat(provider.baseUrl, "/")
                                : provider.baseUrl;
                            return [4 /*yield*/, (0, rxjs_1.firstValueFrom)(this.httpService.get(summaryUrl, {
                                    headers: this.requestHeaders,
                                    timeout: 4500,
                                }))];
                        case 3:
                            response = _a.sent();
                            if (response.data && response.data.uf && response.data.dolar) {
                                result = {
                                    raw: response.data,
                                    source: 'live',
                                    providerLabel: provider.label,
                                };
                                this.summaryCache = {
                                    data: result,
                                    expiresAt: Date.now() + CACHE_TTL_MS,
                                };
                                return [2 /*return*/, result];
                            }
                            return [3 /*break*/, 5];
                        case 4:
                            err_5 = _a.sent();
                            this.logger.warn("Proveedor ".concat(provider.label, " no disponible: ").concat(err_5.message));
                            return [3 /*break*/, 5];
                        case 5:
                            _i++;
                            return [3 /*break*/, 1];
                        case 6: return [2 /*return*/, {
                                raw: cost_of_living_snapshot_1.FALLBACK_MINDICADOR_SUMMARY,
                                source: 'fallback',
                                providerLabel: 'Snapshot Resiliente BFF (BCCh)',
                            }];
                    }
                });
            });
        };
        CostOfLivingService_1.prototype.resolveOdepaResourceId = function () {
            return __awaiter(this, void 0, void 0, function () {
                var response, packages, _i, packages_1, pkg, activeResources, chosenId, err_6;
                var _a, _b, _c, _d;
                return __generator(this, function (_e) {
                    switch (_e.label) {
                        case 0:
                            if (this.isFresh(this.odepaResourceIdCache)) {
                                return [2 /*return*/, this.odepaResourceIdCache.data];
                            }
                            _e.label = 1;
                        case 1:
                            _e.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, (0, rxjs_1.firstValueFrom)(this.httpService.get("".concat(ODEPA_ACTION_BASE, "/package_search"), {
                                    params: { q: 'consumidor', rows: 5 },
                                    headers: this.requestHeaders,
                                    timeout: 6000,
                                }))];
                        case 2:
                            response = _e.sent();
                            packages = (_c = (_b = (_a = response.data) === null || _a === void 0 ? void 0 : _a.result) === null || _b === void 0 ? void 0 : _b.results) !== null && _c !== void 0 ? _c : [];
                            for (_i = 0, packages_1 = packages; _i < packages_1.length; _i++) {
                                pkg = packages_1[_i];
                                activeResources = ((_d = pkg.resources) !== null && _d !== void 0 ? _d : []).filter(function (res) { return res.datastore_active !== false && res.id; });
                                if (activeResources.length > 0) {
                                    activeResources.sort(function (a, b) {
                                        var _a, _b, _c, _d;
                                        var labelA = "".concat((_a = a.name) !== null && _a !== void 0 ? _a : '', " ").concat((_b = a.last_modified) !== null && _b !== void 0 ? _b : '');
                                        var labelB = "".concat((_c = b.name) !== null && _c !== void 0 ? _c : '', " ").concat((_d = b.last_modified) !== null && _d !== void 0 ? _d : '');
                                        return labelB.localeCompare(labelA, 'es');
                                    });
                                    chosenId = activeResources[0].id;
                                    this.odepaResourceIdCache = {
                                        data: chosenId,
                                        expiresAt: Date.now() + 60 * 60 * 1000,
                                    };
                                    return [2 /*return*/, chosenId];
                                }
                            }
                            return [3 /*break*/, 4];
                        case 3:
                            err_6 = _e.sent();
                            this.logger.warn("No fue posible descubrir resource_id CKAN en ODEPA: ".concat(err_6.message));
                            return [3 /*break*/, 4];
                        case 4: return [2 /*return*/, null];
                    }
                });
            });
        };
        CostOfLivingService_1.prototype.fetchOdepaConsumerRecords = function (targetRegion) {
            return __awaiter(this, void 0, void 0, function () {
                var cacheKey, cached, resourceId, response, records, err_7;
                var _a, _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            cacheKey = targetRegion.toLowerCase();
                            cached = this.odepaRecordsCache.get(cacheKey);
                            if (this.isFresh(cached)) {
                                return [2 /*return*/, {
                                        records: cached.data.records,
                                        allRegionsSource: cost_of_living_snapshot_1.FALLBACK_ODEPA_RECORDS,
                                        source: cached.data.source,
                                    }];
                            }
                            return [4 /*yield*/, this.resolveOdepaResourceId()];
                        case 1:
                            resourceId = _d.sent();
                            if (!resourceId) return [3 /*break*/, 5];
                            _d.label = 2;
                        case 2:
                            _d.trys.push([2, 4, , 5]);
                            return [4 /*yield*/, (0, rxjs_1.firstValueFrom)(this.httpService.get("".concat(ODEPA_ACTION_BASE, "/datastore_search"), {
                                    params: {
                                        resource_id: resourceId,
                                        filters: JSON.stringify({ Region: targetRegion }),
                                        sort: '_id desc',
                                        limit: 800,
                                    },
                                    headers: this.requestHeaders,
                                    timeout: 8000,
                                }))];
                        case 3:
                            response = _d.sent();
                            records = (_c = (_b = (_a = response.data) === null || _a === void 0 ? void 0 : _a.result) === null || _b === void 0 ? void 0 : _b.records) !== null && _c !== void 0 ? _c : [];
                            if (records.length >= 6) {
                                this.odepaRecordsCache.set(cacheKey, {
                                    data: { records: records, source: 'live' },
                                    expiresAt: Date.now() + CACHE_TTL_MS,
                                });
                                return [2 /*return*/, {
                                        records: records,
                                        allRegionsSource: __spreadArray(__spreadArray([], records, true), cost_of_living_snapshot_1.FALLBACK_ODEPA_RECORDS, true),
                                        source: 'live',
                                    }];
                            }
                            return [3 /*break*/, 5];
                        case 4:
                            err_7 = _d.sent();
                            this.logger.warn("Consulta datastore_search de ODEPA fall\u00F3 o expir\u00F3: ".concat(err_7.message));
                            return [3 /*break*/, 5];
                        case 5: return [2 /*return*/, {
                                records: cost_of_living_snapshot_1.FALLBACK_ODEPA_RECORDS,
                                allRegionsSource: cost_of_living_snapshot_1.FALLBACK_ODEPA_RECORDS,
                                source: 'fallback',
                            }];
                    }
                });
            });
        };
        return CostOfLivingService_1;
    }());
    __setFunctionName(_classThis, "CostOfLivingService");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        CostOfLivingService = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return CostOfLivingService = _classThis;
}();
exports.CostOfLivingService = CostOfLivingService;
