"use strict";
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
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
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CostOfLivingController = void 0;
var common_1 = require("@nestjs/common");
var CostOfLivingController = function () {
    var _classDecorators = [(0, common_1.Controller)('cost-of-living')];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _instanceExtraInitializers = [];
    var _getOverview_decorators;
    var _getSourcesCatalog_decorators;
    var _probeExternalSource_decorators;
    var _getIndicatorByDate_decorators;
    var _getIndicatorHistory_decorators;
    var _getFoodPrices_decorators;
    var CostOfLivingController = _classThis = /** @class */ (function () {
        function CostOfLivingController_1(costOfLivingService) {
            this.costOfLivingService = (__runInitializers(this, _instanceExtraInitializers), costOfLivingService);
        }
        CostOfLivingController_1.prototype.getOverview = function (region, refresh) {
            var forceRefresh = refresh === 'true' || refresh === '1';
            return this.costOfLivingService.getOverview(region, forceRefresh);
        };
        CostOfLivingController_1.prototype.getSourcesCatalog = function () {
            return this.costOfLivingService.getSourcesCatalog();
        };
        CostOfLivingController_1.prototype.probeExternalSource = function (target, year, region, code, date, limit) {
            return this.costOfLivingService.probeExternalSource({
                target: target !== null && target !== void 0 ? target : 'odepa-datastore',
                year: year ? Number(year) : undefined,
                region: region,
                code: code,
                date: date,
                limit: limit ? Number(limit) : undefined,
            });
        };
        CostOfLivingController_1.prototype.getIndicatorByDate = function (code, date) {
            return this.costOfLivingService.getIndicatorByDate(code, date);
        };
        CostOfLivingController_1.prototype.getIndicatorHistory = function (code) {
            return this.costOfLivingService.getIndicatorHistory(code);
        };
        CostOfLivingController_1.prototype.getFoodPrices = function (region) {
            return this.costOfLivingService.getFoodPricesByRegion(region);
        };
        return CostOfLivingController_1;
    }());
    __setFunctionName(_classThis, "CostOfLivingController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _getOverview_decorators = [(0, common_1.Get)('overview')];
        _getSourcesCatalog_decorators = [(0, common_1.Get)('sources')];
        _probeExternalSource_decorators = [(0, common_1.Get)('sources/probe')];
        _getIndicatorByDate_decorators = [(0, common_1.Get)('indicators/:code/by-date')];
        _getIndicatorHistory_decorators = [(0, common_1.Get)('indicators/:code')];
        _getFoodPrices_decorators = [(0, common_1.Get)('food-prices')];
        __esDecorate(_classThis, null, _getOverview_decorators, { kind: "method", name: "getOverview", static: false, private: false, access: { has: function (obj) { return "getOverview" in obj; }, get: function (obj) { return obj.getOverview; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getSourcesCatalog_decorators, { kind: "method", name: "getSourcesCatalog", static: false, private: false, access: { has: function (obj) { return "getSourcesCatalog" in obj; }, get: function (obj) { return obj.getSourcesCatalog; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _probeExternalSource_decorators, { kind: "method", name: "probeExternalSource", static: false, private: false, access: { has: function (obj) { return "probeExternalSource" in obj; }, get: function (obj) { return obj.probeExternalSource; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getIndicatorByDate_decorators, { kind: "method", name: "getIndicatorByDate", static: false, private: false, access: { has: function (obj) { return "getIndicatorByDate" in obj; }, get: function (obj) { return obj.getIndicatorByDate; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getIndicatorHistory_decorators, { kind: "method", name: "getIndicatorHistory", static: false, private: false, access: { has: function (obj) { return "getIndicatorHistory" in obj; }, get: function (obj) { return obj.getIndicatorHistory; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _getFoodPrices_decorators, { kind: "method", name: "getFoodPrices", static: false, private: false, access: { has: function (obj) { return "getFoodPrices" in obj; }, get: function (obj) { return obj.getFoodPrices; } }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        CostOfLivingController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return CostOfLivingController = _classThis;
}();
exports.CostOfLivingController = CostOfLivingController;
