"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.BP_Cube = void 0;
const UE = __importStar(require("ue"));
const puerts_1 = require("puerts");
const uclass = UE.Class.Load("/Game/Test/BP_Cube.BP_Cube_C");
const jsClass = puerts_1.blueprint.tojs(uclass);
class BP_Cube extends jsClass {
    /**
     * 注意：
     * 1. 蓝图对象的实例化由引擎完成，TypeScript 侧的构造函数（constructor）不会被自动调用。
     * 2. 只有在 TypeScript 代码中主动 new TS_Cube() 时，才会执行构造函数。
     * 3. 通常情况下，建议在 ReceiveBeginPlay 等生命周期函数中做初始化逻辑。
     *
     * 示例：
     * constructor() {
     *     super();
     *     console.log("BP_Cube instance created");
     *
     *     // 在这里添加初始化逻辑
     * }
     */
    ReceiveTick(deltaSeconds) {
        this.K2_AddActorLocalRotation(new UE.Rotator(0, deltaSeconds * 5, deltaSeconds * 10), false, (0, puerts_1.$ref)(), false);
    }
}
exports.BP_Cube = BP_Cube;
puerts_1.blueprint.mixin(jsClass, BP_Cube);
//# sourceMappingURL=BP_Cube.js.map