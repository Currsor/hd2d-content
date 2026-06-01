"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeroLogic = void 0;
const GameObjectBase_1 = require("../Mixin/GameObjectBase");
/**
 * 英雄逻辑示例
 * 继承 GameObjectBase，实现具体的英雄行为
 */
class HeroLogic extends GameObjectBase_1.GameObjectBase {
    /** 移动速度 */
    moveSpeed = 300;
    /** 生命值 */
    health = 100;
    Init(owner) {
        super.Init(owner);
        console.log(`[HeroLogic] 英雄逻辑初始化: ${owner.GetName()}`);
        // 如果需要访问 Actor 特有的方法，可以用 getOwnerAs:
        // const actor = this.getOwnerAs<UE.Actor>();
    }
    Update(deltaTime) {
        if (!this.owner)
            return;
        // 示例：在这里编写英雄的每帧更新逻辑
        // 如移动、技能CD更新、状态检测等
    }
    Destroy() {
        console.log(`[HeroLogic] 英雄逻辑销毁`);
        super.Destroy();
    }
}
exports.HeroLogic = HeroLogic;
//# sourceMappingURL=HeroLogic.js.map