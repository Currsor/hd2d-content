"use strict";
/**
 * 事件类型常量定义
 * 所有事件名称统一在此定义，避免字符串硬编码
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventTypes = void 0;
exports.EventTypes = {
    // ========== 生命周期事件 ==========
    /** 每帧更新（替代原来的 UpdateLogic 轮询） */
    OnTick: "OnTick",
    /** Actor 生成完成 */
    OnActorSpawned: "OnActorSpawned",
    /** Actor 即将销毁 */
    OnActorDestroying: "OnActorDestroying",
    // ========== UI 事件 ==========
    /** UI 初始化完成 */
    OnUIInitialized: "OnUIInitialized",
    /** UI 即将关闭 */
    OnUIClosing: "OnUIClosing",
    // ========== 关卡事件 ==========
    /** 关卡切换开始 */
    OnLevelChanging: "OnLevelChanging",
    /** 关卡切换完成 */
    OnLevelChanged: "OnLevelChanged",
    // ========== 游戏逻辑事件（可按需扩展） ==========
    /** 碰撞事件 */
    OnCollision: "OnCollision",
    /** 伤害事件 */
    OnDamage: "OnDamage",
};
//# sourceMappingURL=EventTypes.js.map