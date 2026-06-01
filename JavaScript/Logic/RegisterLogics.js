"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 逻辑类注册入口
 * 在此文件中注册所有逻辑类型和服务
 */
const LogicManager_1 = require("../Mixin/LogicManager");
const DIContainer_1 = require("../Mixin/DIContainer");
const BP_Cube_1 = require("./BP_Cube");
const logicManager = LogicManager_1.LogicManager.getInstance();
const container = DIContainer_1.DIContainer.getInstance();
// ========== 在此注册所有逻辑类型 ==========
logicManager.registerLogicClass("BP_Cube", BP_Cube_1.BP_Cube);
// ========== 在此注册所有服务（示例） ==========
// container.register("ConfigService", () => new ConfigService());
// container.register("AudioService", () => new AudioService());
console.log("[RegisterLogics] 所有逻辑类型和服务注册完毕");
//# sourceMappingURL=RegisterLogics.js.map