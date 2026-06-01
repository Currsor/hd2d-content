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
exports.CubeLogic = void 0;
const UE = __importStar(require("ue"));
const puerts_1 = require("puerts");
const GameObjectBase_1 = require("../Mixin/GameObjectBase");
/**
 * Cube 的逻辑类（继承 GameObjectBase，由 LogicManager 管理）
 * 对应蓝图：BP_Cube
 *
 * 使用方式：
 *   蓝图 BP_Cube 中调用 BFL_JSLogic::InitializeLogic(Self, "Cube")
 *   无需再对 BP_Cube 做单独的 mixin
 */
class CubeLogic extends GameObjectBase_1.GameObjectBase {
    Init(owner) {
        super.Init(owner);
        console.log(`[CubeLogic] Cube 逻辑初始化: ${owner.GetName()}`);
    }
    Update(deltaTime) {
        // 获取 Actor 类型的 owner
        const actor = this.getOwnerAs();
        if (actor) {
            actor.K2_AddActorLocalRotation(new UE.Rotator(0, deltaTime * 5, deltaTime * 10), false, (0, puerts_1.$ref)(), false);
        }
    }
    Destroy() {
        console.log(`[CubeLogic] Cube 逻辑销毁`);
        super.Destroy();
    }
}
exports.CubeLogic = CubeLogic;
//# sourceMappingURL=CubeLogic.js.map