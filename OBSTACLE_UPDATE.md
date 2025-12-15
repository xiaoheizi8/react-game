# 🎮 障碍物系统更新说明

## 📋 更新概述

保留三跑道系统，新增两种障碍物类型：
1. **横向飞行障碍物**：从屏幕右侧飞向跑道（导弹🚀、蜜蜂🐝、老鹰🦅等）
2. **地面固定障碍物**：固定在跑道上，通过背景滚动效果接近（地刺🔺、石头🪨等）

## 🎯 核心特性

### 1. 三跑道系统（保留）

**跑道配置：**
- 左跑道：x=250
- 中跑道：x=400
- 右跑道：x=550

**玩家控制：**
- A/D键或←→：切换跑道
- 空格键：跳跃/二段跳
- Shift键：滑铲

### 2. 横向飞行障碍物（新增）

**特点：**
- 从屏幕右侧（x=850）生成
- 使用Tween动画飞向目标跑道
- 飞行时间：1.5秒
- 不受重力影响

**障碍物类型：**
- 🚀 导弹（城市主题）
- 🐝 蜜蜂（城市/森林主题）
- 🦅 老鹰（森林主题）
- ❄️ 雪花（雪地主题）

**实现代码：**
```typescript
if (obstacle.flying) {
  // 从右侧生成
  obstacleObj = this.add.text(850, obstacle.y, obstacle.emoji, { fontSize: obstacle.size });
  this.physics.add.existing(obstacleObj);
  const body = obstacleObj.body as Phaser.Physics.Arcade.Body;
  body.setAllowGravity(false);
  body.setSize(35, 35);
  
  // 飞向目标跑道
  this.tweens.add({
    targets: obstacleObj,
    x: laneX,
    duration: 1500,
    ease: 'Linear',
  });
}
```

### 3. 地面固定障碍物（新增）

**特点：**
- 直接在目标跑道上生成
- 向左移动（速度=gameSpeed）
- 模拟玩家向前跑的效果

**障碍物类型：**
- 🔺 地刺（所有主题）
- 🪨 石头（城市主题）
- 🪵 木头（森林主题）
- 🧊 冰块（雪地主题）

**实现代码：**
```typescript
else {
  // 直接在跑道上生成
  obstacleObj = this.add.text(laneX, obstacle.y, obstacle.emoji, { fontSize: obstacle.size });
  this.physics.add.existing(obstacleObj);
  const body = obstacleObj.body as Phaser.Physics.Arcade.Body;
  body.setVelocityX(-this.gameSpeed); // 向左移动
  body.setAllowGravity(false);
  body.setSize(35, 35);
}
```

### 4. 低矮障碍物（保留）

**特点：**
- 可以使用滑铲通过
- 固定在跑道上

**障碍物类型：**
- 📦 箱子（城市主题）
- 🌳 倒木（森林主题）
- ⛄ 雪人（雪地主题）

## 🎮 游戏玩法

### 躲避策略

1. **地面固定障碍物：**
   - 提前观察障碍物所在跑道
   - 切换到安全跑道
   - 或使用跳跃躲避

2. **横向飞行障碍物：**
   - 观察飞行轨迹
   - 判断目标跑道
   - 提前切换到其他跑道
   - 或使用跳跃躲避

3. **低矮障碍物：**
   - 使用滑铲通过
   - 或切换跑道躲避

### 金币和道具

**金币生成：**
- 在某条跑道上生成金币链
- 垂直排列（3-6个）
- 可以在地面或空中

**道具生成：**
- 在某条跑道上生成
- 空中高度（y=380-420）
- 需要切换跑道收集

## 🔧 技术实现

### 障碍物数据结构

```typescript
{
  emoji: '🚀',        // 显示的表情
  type: 'missile',    // 障碍物类型
  y: 400,             // Y坐标
  size: '45px',       // 字体大小
  canSlide: false,    // 是否可以滑铲通过
  flying: true        // 是否为飞行障碍物
}
```

### 障碍物属性

每个障碍物对象包含：
- `targetLane`: 目标跑道（'left' | 'center' | 'right'）
- `obstacleType`: 障碍物类型
- `canSlide`: 是否可以滑铲
- `isFlying`: 是否为飞行障碍物

### 跑道选择逻辑

```typescript
const currentLane = useGameStore.getState().stats.currentLane;
const lanes: LaneType[] = ['left', 'center', 'right'];

// 优先选择不是当前跑道的跑道
const availableLanes = lanes.filter(l => l !== currentLane);
const targetLane = Phaser.Math.RND.pick(availableLanes.length > 0 ? availableLanes : lanes);
```

## 📊 主题配置

### 城市主题
- 地刺：🔺
- 石头：🪨
- 导弹：🚀（飞行）
- 蜜蜂：🐝（飞行）
- 箱子：📦（可滑铲）

### 森林主题
- 地刺：🔺
- 木头：🪵
- 蜜蜂：🐝（飞行）
- 老鹰：🦅（飞行）
- 倒木：🌳（可滑铲）

### 雪地主题
- 地刺：🔺
- 冰块：🧊
- 雪花：❄️（飞行）
- 雪人：⛄（可滑铲）

## 🎯 游戏体验

### 优势

1. **更丰富的玩法**：两种障碍物类型增加游戏变化
2. **更高的策略性**：需要观察和判断障碍物类型
3. **更强的视觉冲击**：飞行障碍物增加动态效果
4. **保留经典玩法**：三跑道系统保持不变

### 挑战

1. **飞行障碍物**：需要观察轨迹并提前反应
2. **地面障碍物**：需要提前观察跑道并切换
3. **混合障碍物**：同时出现多种障碍物时需要快速决策

## 🐛 已知问题

无

## 🚀 后续优化建议

1. **障碍物组合**：设计特定的障碍物组合模式（如飞行+地面）
2. **难度曲线**：根据距离逐渐增加飞行障碍物比例
3. **视觉效果**：为飞行障碍物添加拖尾效果
4. **音效优化**：为飞行障碍物添加独特音效（如导弹呼啸声）
5. **预警系统**：在飞行障碍物生成时显示箭头提示

## 📝 测试清单

- [x] 三跑道系统正常
- [x] 左右切换跑道功能正常
- [x] 飞行障碍物从右侧飞来
- [x] 地面障碍物固定在跑道上
- [x] 障碍物碰撞检测正常
- [x] 金币和道具在跑道上生成
- [x] 跳跃和滑铲功能正常
- [x] 倒霉值系统正常
- [x] 游戏指南更新
- [x] Lint检查通过

## 🎉 完成状态

✅ 所有功能已实现并测试通过
✅ 代码质量检查通过
✅ 文档已更新
✅ 保留原有三跑道系统
✅ 新增横向飞行和地面固定两种障碍物类型

---

**更新时间：** 2025-12-15
**版本：** v2.1 - 混合障碍物系统
