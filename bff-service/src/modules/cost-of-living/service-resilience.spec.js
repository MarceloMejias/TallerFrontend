"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
var strict_1 = require("node:assert/strict");
var node_test_1 = require("node:test");
var rxjs_1 = require("rxjs");
var cost_of_living_controller_1 = require("./cost-of-living.controller");
var cost_of_living_service_1 = require("./cost-of-living.service");
(0, node_test_1.describe)('CostOfLivingController & Service Resilience', function () {
    (0, node_test_1.it)('returns structured overview, 11-year trajectories and history even when external APIs fail', function () { return __awaiter(void 0, void 0, void 0, function () {
        var failingHttp, service, controller, overview, ufHistory, historicalQuote, catalog, wage2026, probe;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    failingHttp = {
                        get: function () { return (0, rxjs_1.throwError)(function () { return new Error('Simulated upstream 503 / timeout'); }); },
                    };
                    service = new cost_of_living_service_1.CostOfLivingService(failingHttp);
                    controller = new cost_of_living_controller_1.CostOfLivingController(service);
                    return [4 /*yield*/, controller.getOverview('Región del Biobío', 'true')];
                case 1:
                    overview = _a.sent();
                    strict_1.default.equal(overview.selectedRegion, 'Región del Biobío');
                    strict_1.default.equal(overview.status.isDegraded, true);
                    strict_1.default.equal(overview.status.indicatorsSource, 'fallback');
                    strict_1.default.equal(overview.status.odepaSource, 'fallback');
                    strict_1.default.equal(overview.indicators.length, 4);
                    strict_1.default.equal(overview.availableYears.length, 11);
                    strict_1.default.ok(overview.foodPrices.length >= 14);
                    strict_1.default.ok(overview.status.warnings.length >= 2);
                    return [4 /*yield*/, controller.getIndicatorHistory('uf')];
                case 2:
                    ufHistory = _a.sent();
                    strict_1.default.equal(ufHistory.code, 'uf');
                    strict_1.default.equal(ufHistory.source, 'fallback');
                    strict_1.default.ok(ufHistory.points.length >= 10);
                    return [4 /*yield*/, controller.getIndicatorByDate('uf', '2018-05-15')];
                case 3:
                    historicalQuote = _a.sent();
                    strict_1.default.equal(historicalQuote.code, 'uf');
                    strict_1.default.equal(historicalQuote.source, 'fallback');
                    strict_1.default.ok(historicalQuote.value > 25000 && historicalQuote.value < 30000);
                    catalog = controller.getSourcesCatalog();
                    strict_1.default.equal(catalog.sources.length, 3);
                    wage2026 = catalog.minimumWageAuditTable.find(function (w) { return w.year === 2026; });
                    strict_1.default.equal(wage2026 === null || wage2026 === void 0 ? void 0 : wage2026.minimumWageClp, 553553);
                    strict_1.default.equal(wage2026 === null || wage2026 === void 0 ? void 0 : wage2026.minimumWageLaw, 'Ley N° 21.830');
                    strict_1.default.equal(wage2026 === null || wage2026 === void 0 ? void 0 : wage2026.weeklyLegalHours, 42);
                    strict_1.default.equal(wage2026 === null || wage2026 === void 0 ? void 0 : wage2026.hourlyMinimumWageClp, 3075);
                    return [4 /*yield*/, controller.probeExternalSource('odepa-datastore', '2026')];
                case 4:
                    probe = _a.sent();
                    strict_1.default.equal(probe.target, 'odepa-datastore');
                    strict_1.default.equal(probe.sourceMode, 'fallback');
                    return [2 /*return*/];
            }
        });
    }); });
});
