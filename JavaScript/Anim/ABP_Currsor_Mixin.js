"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CurrsorFieldMapper = exports.ABP_Currsor_Mixin = void 0;
const puerts_1 = require("puerts");
const AnimStateSync_1 = require("../Anim/AnimStateSync");
// ======================== 字段映射器 ========================
/**
 * ABP_Currsor_C 专用的字段写回映射器。
 * 将 AnimState 中的布尔值写入蓝图变量。
 *
 * 如果后续 ABP_Currsor_C 新增了更多动画变量，只需在此扩展。
 */
class CurrsorFieldMapper {
    applyState(animInstance, state) {
        // ShouldMove —— 蓝图中驱动 Idle ↔ Walk 状态机过渡
        if ("ShouldMove" in animInstance) {
            animInstance.ShouldMove = state.shouldMove;
        }
        // ---- 扩展点：后续可在此追加更多字段写回 ----
        // 示例：
        // if ("IsOnGround" in animInstance) {
        //     (animInstance as any).IsOnGround = state.isOnGround;
        // }
        // if ("IsFalling" in animInstance) {
        //     (animInstance as any).IsFalling = state.isFalling;
        // }
    }
}
exports.CurrsorFieldMapper = CurrsorFieldMapper;
// ======================== Mixin 类 ========================
/**
 * 每个被 mixin 注入的实例会共享同一个类定义，
 * 但运行时各实例拥有独立的 _syncContext。
 * 使用 WeakMap 存储每个实例独立的上下文，避免属性污染。
 */
const contextMap = new WeakMap();
/** 获取或创建实例对应的同步上下文 */
function getOrCreateContext(inst) {
    let ctx = contextMap.get(inst);
    if (!ctx) {
        ctx = new AnimStateSync_1.AnimStateSyncContext(new CurrsorFieldMapper());
        contextMap.set(inst, ctx);
    }
    return ctx;
}
/**
 * ABP_Currsor_C 的 Mixin 方法集合。
 *
 * 蓝图中定义的函数签名需与此处方法名一一对应：
 *   - BindCharacter(CharacterObj: Object, AnimInst: Object) → void
 *   - TickAnimState(DeltaTime: Float) → void
 */
class ABP_Currsor_Mixin {
    /**
     * 蓝图绑定入口 —— 由蓝图 OnInit 或 BeginPlay 中调用。
     *
     * @param CharacterObj 蓝图传入的角色对象（期望为 CharacterBase 或子类）
     * @param AnimInst 动画实例自身引用（蓝图传入 Self）
     */
    BindCharacter(CharacterObj, AnimInst) {
        const self = this;
        const ctx = getOrCreateContext(self);
        // 如果已绑定，覆盖式重新绑定（需求 6.3：可预测的覆盖策略）
        if (ctx.isBound()) {
            console.log("[ABP_Currsor_Mixin] 重复绑定，覆盖之前的绑定");
        }
        // UE.Object 无 IsValid()，通过 try-catch 探测对象有效性
        let animInst;
        try {
            animInst = (AnimInst && AnimInst.GetName()) ? AnimInst : self;
        }
        catch {
            animInst = self;
        }
        const success = ctx.bind(CharacterObj, animInst);
        if (!success) {
            console.warn("[ABP_Currsor_Mixin] BindCharacter 绑定失败，请检查传入对象");
        }
    }
    /**
     * 每帧状态同步 —— 由蓝图 OnTick(Event Blueprint Update Animation) 中调用。
     *
     * @param DeltaTime 帧间隔时间（秒）
     */
    TickAnimState(DeltaTime) {
        const self = this;
        const ctx = contextMap.get(self);
        // 未绑定时安静跳过（需求 6.1：先 Tick 后绑定不报错）
        if (!ctx || !ctx.isBound()) {
            return;
        }
        ctx.tick();
    }
}
exports.ABP_Currsor_Mixin = ABP_Currsor_Mixin;
// ======================== 执行 Mixin 注入 ========================
const ABP_Currsor_C_Class = (0, puerts_1.blueprint)("/Game/Blueprints/Player/Currsor/Anim/ABP_Currsor.ABP_Currsor_C");
if (ABP_Currsor_C_Class) {
    puerts_1.blueprint.mixin(ABP_Currsor_C_Class, ABP_Currsor_Mixin);
    console.log("[ABP_Currsor_Mixin] Mixin 注入成功");
}
else {
    console.error("[ABP_Currsor_Mixin] 未找到蓝图类 ABP_Currsor_C，请检查路径: " +
        "/Game/Blueprints/Player/Currsor/Anim/ABP_Currsor");
}
//# sourceMappingURL=ABP_Currsor_Mixin.js.map