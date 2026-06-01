"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MonsterLogic = void 0;
const GameObjectBase_1 = require("../Mixin/GameObjectBase");
/**
 * 怪物逻辑示例
 * 继承 GameObjectBase，实现具体的怪物AI行为
 */
class MonsterLogic extends GameObjectBase_1.GameObjectBase {
    /** 巡逻速度 */
    patrolSpeed = 150;
    /** 追击速度 */
    chaseSpeed = 250;
    /** 攻击范围 */
    attackRange = 100;
    /** 当前AI状态 */
    aiState = "idle";
    Init(owner) {
        super.Init(owner);
        this.aiState = "patrol";
        console.log(`[MonsterLogic] 怪物逻辑初始化: ${owner.GetName()}`);
    }
    Update(deltaTime) {
        if (!this.owner)
            return;
        // 示例：根据AI状态执行不同行为
        switch (this.aiState) {
            case "idle":
                // 待机逻辑
                break;
            case "patrol":
                // 巡逻逻辑
                break;
            case "chase":
                // 追击逻辑
                break;
            case "attack":
                // 攻击逻辑
                break;
        }
    }
    Destroy() {
        console.log(`[MonsterLogic] 怪物逻辑销毁`);
        super.Destroy();
    }
}
exports.MonsterLogic = MonsterLogic;
//# sourceMappingURL=MonsterLogic.js.map