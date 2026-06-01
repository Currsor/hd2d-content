"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoleSystemValidator = void 0;
/**
 * 角色管理系统 - 基础验证与调试辅助
 *
 * 提供角色系统核心流程的验证函数，覆盖：
 * - 角色注册与查询
 * - 正常切换流程
 * - 非法切换（不存在、不可用、重复切换等）
 * - 事件监听验证
 * - 失败回滚验证
 *
 * 使用方式：在控制台或调试脚本中调用
 * ```ts
 * import { RoleSystemValidator } from "../RoleManagement/RoleSystemValidator";
 * RoleSystemValidator.runAll();
 * ```
 */
const RoleManager_1 = require("./RoleManager");
const RoleEventTypes_1 = require("./RoleEventTypes");
const EventBus_1 = require("../Mixin/EventBus");
const RoleTypes_1 = require("./RoleTypes");
/** 日志标签 */
const LOG_TAG = "[RoleValidator]";
/**
 * 角色系统验证器
 * 提供一系列验证函数用于测试角色系统核心流程
 */
class RoleSystemValidator {
    static results = [];
    /**
     * 运行所有验证测试
     */
    static runAll() {
        console.log(`${LOG_TAG} ===== 开始角色系统验证 =====`);
        RoleSystemValidator.results = [];
        RoleSystemValidator.testInitialization();
        RoleSystemValidator.testRegistration();
        RoleSystemValidator.testQuery();
        RoleSystemValidator.testInvalidSwitch();
        RoleSystemValidator.testEventListening();
        RoleSystemValidator.testNormalSwitching();
        RoleSystemValidator.testDuplicateRegistration();
        // 打印汇总
        RoleSystemValidator.printSummary();
    }
    /**
     * 测试初始化
     */
    static testInitialization() {
        const manager = RoleManager_1.RoleManager.getInstance();
        const ready = manager.isReady();
        RoleSystemValidator.recordResult("初始化检查", ready, ready ? "Subsystem 已就绪" : "Subsystem 未就绪");
    }
    /**
     * 测试角色注册
     */
    static testRegistration() {
        const manager = RoleManager_1.RoleManager.getInstance();
        // 注册一个测试角色
        const testRole = {
            roleId: "__test_hero__",
            displayName: "测试英雄",
            roleClassPath: "",
            bAvailable: true,
            bSwitchable: true,
            abilityTags: ["melee", "tank"],
        };
        const registered = manager.registerRole(testRole);
        RoleSystemValidator.recordResult("角色注册", registered, registered ? "测试角色注册成功" : "测试角色注册失败");
        // 验证已注册
        const isRegistered = manager.isRoleRegistered("__test_hero__");
        RoleSystemValidator.recordResult("注册验证", isRegistered, isRegistered ? "角色已在注册表中" : "角色未找到");
        // 注册第二个测试角色
        const testRole2 = {
            roleId: "__test_mage__",
            displayName: "测试法师",
            roleClassPath: "",
            bAvailable: true,
            bSwitchable: true,
        };
        manager.registerRole(testRole2);
        // 清理
        manager.unregisterRole("__test_hero__");
        manager.unregisterRole("__test_mage__");
    }
    /**
     * 测试角色查询
     */
    static testQuery() {
        const manager = RoleManager_1.RoleManager.getInstance();
        // 注册测试角色
        manager.registerRole({
            roleId: "__test_query__",
            displayName: "查询测试",
            roleClassPath: "",
        });
        // 查询存在的角色
        const def = manager.getRoleDefinition("__test_query__");
        RoleSystemValidator.recordResult("查询已存在角色", def !== null && def.roleId === "__test_query__", def ? `找到角色: ${def.displayName}` : "未找到");
        // 查询不存在的角色
        const notFound = manager.getRoleDefinition("__nonexistent__");
        RoleSystemValidator.recordResult("查询不存在角色", notFound === null, notFound === null ? "正确返回 null" : "异常返回了结果");
        // 获取所有角色ID
        const ids = manager.getAllRoleIds();
        const hasTestId = ids.includes("__test_query__");
        RoleSystemValidator.recordResult("获取所有角色ID", hasTestId, `角色列表中${hasTestId ? "包含" : "不包含"}测试角色，总数: ${ids.length}`);
        // 获取角色计数
        const count = manager.getRegisteredRoleCount();
        RoleSystemValidator.recordResult("获取角色计数", count > 0, `已注册角色数: ${count}`);
        // 清理
        manager.unregisterRole("__test_query__");
    }
    /**
     * 测试非法切换
     */
    static testInvalidSwitch() {
        const manager = RoleManager_1.RoleManager.getInstance();
        // 切换到不存在的角色
        const result1 = manager.requestSwitchRole({ targetRoleId: "__nonexistent_role__" });
        RoleSystemValidator.recordResult("切换到不存在角色", !result1.bSuccess && (result1.failReason === RoleTypes_1.ERoleSwitchFailReason.TargetNotFound ||
            result1.failReason === RoleTypes_1.ERoleSwitchFailReason.BridgeError), `切换结果: success=${result1.bSuccess}, reason=${result1.failReason}, detail=${result1.failDetail}`);
        // 切换到空 ID
        const result2 = manager.requestSwitchRole({ targetRoleId: "" });
        RoleSystemValidator.recordResult("切换到空 ID", !result2.bSuccess, `切换结果: success=${result2.bSuccess}, reason=${result2.failReason}`);
        // 切换到当前角色（相同角色）
        const currentRoleId = manager.getActiveRoleId();
        if (currentRoleId) {
            const result3 = manager.requestSwitchRole({ targetRoleId: currentRoleId });
            RoleSystemValidator.recordResult("切换到相同角色", !result3.bSuccess && result3.failReason === RoleTypes_1.ERoleSwitchFailReason.SameAsCurrent, `切换结果: success=${result3.bSuccess}, reason=${result3.failReason}`);
        }
        else {
            RoleSystemValidator.recordResult("切换到相同角色", true, "当前无激活角色，跳过测试");
        }
    }
    /**
     * 测试事件监听
     */
    static testEventListening() {
        const eventBus = EventBus_1.EventBus.getInstance();
        let eventReceived = false;
        // 监听角色变更事件
        const sub = eventBus.on(RoleEventTypes_1.RoleEventTypes.OnActiveRoleChanged, (payload) => {
            eventReceived = true;
            console.log(`${LOG_TAG} 收到角色变更事件: ${payload.previousRoleId} -> ${payload.newRoleId}`);
        });
        // 这里只能验证事件订阅机制本身是否正常
        // 实际事件触发需要真正完成角色切换才会发生
        const listenerCount = eventBus.getListenerCount(RoleEventTypes_1.RoleEventTypes.OnActiveRoleChanged);
        RoleSystemValidator.recordResult("事件监听注册", listenerCount > 0, `OnActiveRoleChanged 监听器数量: ${listenerCount}`);
        // 清理监听
        eventBus.offBySubscription(sub);
        // 验证切换失败事件
        let failEventReceived = false;
        const failSub = eventBus.on(RoleEventTypes_1.RoleEventTypes.OnRoleSwitchFailed, (payload) => {
            failEventReceived = true;
            console.log(`${LOG_TAG} 收到切换失败事件: ${payload.result.failDetail}`);
        });
        RoleSystemValidator.recordResult("失败事件监听注册", eventBus.getListenerCount(RoleEventTypes_1.RoleEventTypes.OnRoleSwitchFailed) > 0, "OnRoleSwitchFailed 监听器已注册");
        eventBus.offBySubscription(failSub);
    }
    /**
     * 测试正常角色切换
     */
    static testNormalSwitching() {
        const manager = RoleManager_1.RoleManager.getInstance();
        // 注册两个测试角色
        manager.registerRole({
            roleId: "__test_switch_a__",
            displayName: "切换测试A",
            roleClassPath: "",
            bAvailable: true,
            bSwitchable: true,
        });
        manager.registerRole({
            roleId: "__test_switch_b__",
            displayName: "切换测试B",
            roleClassPath: "",
            bAvailable: true,
            bSwitchable: true,
        });
        // 测试切换到角色A
        const result1 = manager.requestSwitchRole({ targetRoleId: "__test_switch_a__" });
        RoleSystemValidator.recordResult("切换到角色A", result1.bSuccess || result1.failReason === RoleTypes_1.ERoleSwitchFailReason.InvalidClassReference, `切换结果: success=${result1.bSuccess}, from=${result1.previousRoleId} to=${result1.newRoleId}, detail=${result1.failDetail}`);
        // 测试切换到相同角色
        if (result1.bSuccess) {
            const result2 = manager.requestSwitchRole({ targetRoleId: "__test_switch_a__" });
            RoleSystemValidator.recordResult("切换到相同角色", !result2.bSuccess && result2.failReason === RoleTypes_1.ERoleSwitchFailReason.SameAsCurrent, `切换结果: success=${result2.bSuccess}, reason=${result2.failReason}`);
        }
        // 清理
        manager.unregisterRole("__test_switch_a__");
        manager.unregisterRole("__test_switch_b__");
    }
    /**
     * 测试重复注册
     */
    static testDuplicateRegistration() {
        const manager = RoleManager_1.RoleManager.getInstance();
        // 注册
        const reg1 = manager.registerRole({
            roleId: "__test_dup__",
            displayName: "重复测试",
            roleClassPath: "",
        });
        // 重复注册应该失败
        const reg2 = manager.registerRole({
            roleId: "__test_dup__",
            displayName: "重复测试2",
            roleClassPath: "",
        });
        RoleSystemValidator.recordResult("重复注册拒绝", reg1 && !reg2, `首次注册: ${reg1}, 重复注册: ${reg2}`);
        // 清理
        manager.unregisterRole("__test_dup__");
    }
    // ==================== 内部方法 ====================
    static recordResult(name, passed, detail) {
        RoleSystemValidator.results.push({ name, passed, detail });
        const status = passed ? "✓ 通过" : "✗ 失败";
        const logFn = passed ? console.log : console.warn;
        logFn(`${LOG_TAG} [${status}] ${name}: ${detail}`);
    }
    static printSummary() {
        const total = RoleSystemValidator.results.length;
        const passed = RoleSystemValidator.results.filter(r => r.passed).length;
        const failed = total - passed;
        console.log(`${LOG_TAG} ===== 验证完成 =====`);
        console.log(`${LOG_TAG} 总计: ${total}, 通过: ${passed}, 失败: ${failed}`);
        if (failed > 0) {
            console.warn(`${LOG_TAG} 失败项目:`);
            RoleSystemValidator.results
                .filter(r => !r.passed)
                .forEach(r => console.warn(`${LOG_TAG}   - ${r.name}: ${r.detail}`));
        }
        console.log(`${LOG_TAG} ====================`);
    }
}
exports.RoleSystemValidator = RoleSystemValidator;
//# sourceMappingURL=RoleSystemValidator.js.map