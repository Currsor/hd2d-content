"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 事件系统测试用例
 * 覆盖实例隔离、同名事件并发、上下文透传、重复订阅保护和销毁后清理
 */
const EventBus_1 = require("../Mixin/EventBus");
const EventContext_1 = require("../Mixin/EventContext");
/** 简单的测试框架 */
let passCount = 0;
let failCount = 0;
function assert(condition, message) {
    if (condition) {
        passCount++;
        console.log(`  ✓ ${message}`);
    }
    else {
        failCount++;
        console.error(`  ✗ FAIL: ${message}`);
    }
}
function describe(name, fn) {
    console.log(`\n=== ${name} ===`);
    fn();
}
/** 获取一个干净的 EventBus 实例（清空状态） */
function freshBus() {
    const bus = EventBus_1.EventBus.getInstance();
    // 使用 clearEvent 逐个清理 + 手动清理测试用的订阅
    // clear() 已废弃但在测试环境仍可使用
    bus.clearForTest();
    return bus;
}
// ========== 测试套件 ==========
describe("作用域匹配规则 - matchesScope", () => {
    const ctx = (0, EventContext_1.createEventContext)("OnTick", 1, 1, [0.016]);
    // SELF 只匹配自身
    assert((0, EventContext_1.matchesScope)(ctx, 1, { filter: EventContext_1.ScopeFilter.SELF }), "SELF: subscriberId === scope → 匹配");
    assert(!(0, EventContext_1.matchesScope)(ctx, 2, { filter: EventContext_1.ScopeFilter.SELF }), "SELF: subscriberId !== scope → 不匹配");
    // GLOBAL_ONLY 只匹配全局事件
    assert(!(0, EventContext_1.matchesScope)(ctx, 1, { filter: EventContext_1.ScopeFilter.GLOBAL_ONLY }), "GLOBAL_ONLY: 实例事件 → 不匹配");
    const globalCtx = (0, EventContext_1.createEventContext)("OnDamage", -1, EventContext_1.GLOBAL_SCOPE, []);
    assert((0, EventContext_1.matchesScope)(globalCtx, 1, { filter: EventContext_1.ScopeFilter.GLOBAL_ONLY }), "GLOBAL_ONLY: 全局事件 → 匹配");
    // SELF_AND_GLOBAL
    assert((0, EventContext_1.matchesScope)(ctx, 1, { filter: EventContext_1.ScopeFilter.SELF_AND_GLOBAL }), "SELF_AND_GLOBAL: 自身实例事件 → 匹配");
    assert((0, EventContext_1.matchesScope)(globalCtx, 1, { filter: EventContext_1.ScopeFilter.SELF_AND_GLOBAL }), "SELF_AND_GLOBAL: 全局事件 → 匹配");
    assert(!(0, EventContext_1.matchesScope)(ctx, 2, { filter: EventContext_1.ScopeFilter.SELF_AND_GLOBAL }), "SELF_AND_GLOBAL: 他人实例事件 → 不匹配");
    // ANY
    assert((0, EventContext_1.matchesScope)(ctx, 999, { filter: EventContext_1.ScopeFilter.ANY }), "ANY: 任意事件 → 匹配");
    // SPECIFIC
    assert((0, EventContext_1.matchesScope)(ctx, 99, { filter: EventContext_1.ScopeFilter.SPECIFIC, targetScopes: [1, 2, 3] }), "SPECIFIC: scope 在目标列表中 → 匹配");
    assert(!(0, EventContext_1.matchesScope)(ctx, 99, { filter: EventContext_1.ScopeFilter.SPECIFIC, targetScopes: [4, 5] }), "SPECIFIC: scope 不在目标列表中 → 不匹配");
    // targetId 精确投递
    const targetCtx = (0, EventContext_1.createEventContext)("OnHeal", 1, 1, [], { targetId: 3 });
    assert((0, EventContext_1.matchesScope)(targetCtx, 3, { filter: EventContext_1.ScopeFilter.ANY }), "targetId: 匹配目标 → 通过");
    assert(!(0, EventContext_1.matchesScope)(targetCtx, 2, { filter: EventContext_1.ScopeFilter.ANY }), "targetId: 不匹配目标 → 阻止");
});
describe("实例隔离 - 不同实例同名事件互不干扰", () => {
    const bus = freshBus();
    let received1 = 0;
    let received2 = 0;
    // 实例 1 订阅，只接收自身
    bus.onScoped("OnTick", 1, () => { received1++; }, { filter: EventContext_1.ScopeFilter.SELF });
    // 实例 2 订阅，只接收自身
    bus.onScoped("OnTick", 2, () => { received2++; }, { filter: EventContext_1.ScopeFilter.SELF });
    // 发送实例 1 的事件
    bus.emitScoped("OnTick", 1, 1, [0.016]);
    assert(received1 === 1, "实例1发送 → 实例1收到");
    assert(received2 === 0, "实例1发送 → 实例2未收到");
    // 发送实例 2 的事件
    bus.emitScoped("OnTick", 2, 2, [0.016]);
    assert(received1 === 1, "实例2发送 → 实例1未收到新事件");
    assert(received2 === 1, "实例2发送 → 实例2收到");
});
describe("全局事件与实例事件共存", () => {
    const bus = freshBus();
    let globalReceived = 0;
    let instanceReceived = 0;
    // 全局订阅者（ANY 模式，与旧行为一致）
    bus.onScoped("OnDamage", -1, () => { globalReceived++; }, { filter: EventContext_1.ScopeFilter.ANY });
    // 实例订阅者（SELF_AND_GLOBAL 模式）
    bus.onScoped("OnDamage", 10, () => { instanceReceived++; }, { filter: EventContext_1.ScopeFilter.SELF_AND_GLOBAL });
    // 全局广播
    bus.emitScoped("OnDamage", -1, EventContext_1.GLOBAL_SCOPE, [100]);
    assert(globalReceived === 1, "全局广播 → 全局订阅者收到");
    assert(instanceReceived === 1, "全局广播 → 实例订阅者(SELF_AND_GLOBAL)也收到");
    // 实例 10 的事件
    bus.emitScoped("OnDamage", 10, 10, [50]);
    assert(globalReceived === 2, "实例10发送 → 全局订阅者(ANY)收到");
    assert(instanceReceived === 2, "实例10发送 → 实例10(SELF_AND_GLOBAL)收到");
    // 实例 20 的事件
    bus.emitScoped("OnDamage", 20, 20, [30]);
    assert(globalReceived === 3, "实例20发送 → 全局订阅者(ANY)收到");
    assert(instanceReceived === 2, "实例20发送 → 实例10(SELF_AND_GLOBAL)未收到");
});
describe("重复订阅保护", () => {
    const bus = freshBus();
    let callCount = 0;
    const handler = () => { callCount++; };
    // 同一 subscriberId + 同一 handler 重复订阅
    bus.onScoped("TestEvent", 5, handler, { filter: EventContext_1.ScopeFilter.ANY });
    bus.onScoped("TestEvent", 5, handler, { filter: EventContext_1.ScopeFilter.ANY });
    bus.emitScoped("TestEvent", -1, EventContext_1.GLOBAL_SCOPE, []);
    assert(callCount === 1, "重复订阅保护：同一handler只注册一次");
});
describe("实例有效性校验", () => {
    const bus = freshBus();
    let received = 0;
    // 设置校验函数：logicId >= 100 的视为无效
    bus.setInstanceValidator((id) => id < 100);
    bus.onScoped("TestValid", 50, () => { received++; }, { filter: EventContext_1.ScopeFilter.ANY });
    bus.onScoped("TestValid", 150, () => { received++; }, { filter: EventContext_1.ScopeFilter.ANY });
    bus.emitScoped("TestValid", -1, EventContext_1.GLOBAL_SCOPE, []);
    assert(received === 1, "有效实例(50)收到事件，无效实例(150)被跳过");
    // 重置校验函数
    bus.setInstanceValidator(() => true);
});
describe("offBySubscriberId 清理", () => {
    const bus = freshBus();
    let count = 0;
    bus.onScoped("E1", 7, () => { count++; }, { filter: EventContext_1.ScopeFilter.ANY });
    bus.onScoped("E2", 7, () => { count++; }, { filter: EventContext_1.ScopeFilter.ANY });
    bus.onScoped("E1", 8, () => { count++; }, { filter: EventContext_1.ScopeFilter.ANY });
    bus.offBySubscriberId(7);
    bus.emitScoped("E1", -1, EventContext_1.GLOBAL_SCOPE, []);
    bus.emitScoped("E2", -1, EventContext_1.GLOBAL_SCOPE, []);
    assert(count === 1, "subscriberId=7 的订阅全部清理，只有 subscriberId=8 的 E1 触发");
});
describe("新 API emitScoped/onScoped 替代旧 API", () => {
    const bus = freshBus();
    let result = "";
    bus.onScoped("NewApiEvent", -1, (data) => { result = data; }, { filter: EventContext_1.ScopeFilter.ANY });
    bus.emitScoped("NewApiEvent", -1, EventContext_1.GLOBAL_SCOPE, ["hello"]);
    assert(result === "hello", "新 API emitScoped → onScoped 正常收发");
});
describe("实例级节流", () => {
    const bus = freshBus();
    let count1 = 0;
    let count2 = 0;
    bus.onScoped("AnimTick", 1, () => { count1++; }, { filter: EventContext_1.ScopeFilter.ANY });
    bus.onScoped("AnimTick", 2, () => { count2++; }, { filter: EventContext_1.ScopeFilter.ANY });
    // 仅对实例1设置节流
    bus.setScopedThrottle("AnimTick", 1, 100);
    // 实例1：首次立即触发
    bus.emitScoped("AnimTick", 1, 1, [0.016]);
    assert(count1 === 1, "实例1首次立即触发");
    // 实例1：未达间隔，被节流
    bus.emitScoped("AnimTick", 1, 1, [0.016]);
    assert(count1 === 1, "实例1第二次被节流");
    // 实例2：无节流，每次都触发
    bus.emitScoped("AnimTick", 2, 2, [0.016]);
    bus.emitScoped("AnimTick", 2, 2, [0.016]);
    assert(count2 === 2, "实例2无节流，两次都触发");
});
describe("调试模式不影响功能", () => {
    const bus = freshBus();
    let received = false;
    bus.setDebugMode(true);
    bus.onScoped("DebugTest", 1, () => { received = true; }, { filter: EventContext_1.ScopeFilter.ANY });
    bus.emitScoped("DebugTest", 1, 1, []);
    assert(received, "调试模式下事件正常分发");
    bus.setDebugMode(false);
});
// ========== 汇总 ==========
console.log(`\n=============================`);
console.log(`测试完成: ${passCount} 通过, ${failCount} 失败`);
console.log(`=============================\n`);
//# sourceMappingURL=EventSystemTest.js.map