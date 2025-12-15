# 🐛 障碍物显示问题调试指南

## 问题描述
游戏页面看不到障碍物

## 已修复的问题

### 1. 障碍物生成位置错误
**问题**：障碍物从屏幕下方（y=700）生成，向上移动到目标位置

**修复方案**：
- 障碍物在指定跑道的X坐标（250/400/550）上生成
- 从屏幕下方（y=700）开始
- 使用Tween动画向上移动到目标Y位置（380-510）
- 到达目标位置后停止移动

### 2. 障碍物移动机制
**原理**：
- 玩家固定在屏幕中央（x=400, y=450）
- 背景向左滚动模拟前进
- 障碍物从下方出现，向上移动到玩家高度
- 模拟3D跑酷效果

## 验证步骤

### 1. 检查游戏是否正确初始化
```typescript
// GamePage.tsx
useEffect(() => {
  gameRef.current = new Phaser.Game(gameConfig);
  setTimeout(() => {
    setGameState('playing');
  }, 100);
}, []);
```

### 2. 检查障碍物生成频率
- 正常状态：每1.5秒生成一个障碍物
- 超大倒霉状态：每1.2秒生成一个障碍物

### 3. 检查障碍物是否在正确的跑道上
- 左跑道：x=250
- 中跑道：x=400
- 右跑道：x=550

### 4. 检查障碍物是否可见
- 障碍物从y=700开始
- 向上移动到y=380-510
- 玩家在y=450
- 应该能看到障碍物从下方出现

## 调试命令

### 1. 查看障碍物数量
打开浏览器控制台，输入：
```javascript
// 获取Phaser游戏实例
const game = window.__PHASER_GAME__;
const scene = game.scene.getScene('MainScene');
console.log('障碍物数量:', scene.obstacles.children.entries.length);
```

### 2. 查看障碍物位置
```javascript
scene.obstacles.children.entries.forEach((obstacle, index) => {
  console.log(`障碍物${index}:`, {
    x: obstacle.x,
    y: obstacle.y,
    emoji: obstacle.text
  });
});
```

### 3. 强制生成障碍物
```javascript
scene.spawnObstacle();
```

## 可能的问题

### 1. 游戏状态不是'playing'
**检查**：
```javascript
console.log('游戏状态:', useGameStore.getState().gameState);
```

**解决**：确保GamePage组件正确设置游戏状态

### 2. 障碍物生成但立即被清理
**检查**：cleanupOffscreenObjects方法是否过早清理障碍物

### 3. 障碍物被其他元素遮挡
**检查**：z-index和渲染顺序

### 4. 障碍物颜色与背景相同
**检查**：障碍物emoji是否正确显示

## 临时调试方案

### 方案1：增加障碍物大小
```typescript
{ fontSize: '80px' } // 原来是40px
```

### 方案2：减少生成间隔
```typescript
if (this.obstacleTimer > 500) { // 原来是1500
  this.spawnObstacle();
  this.obstacleTimer = 0;
}
```

### 方案3：固定障碍物位置（测试用）
```typescript
const obstacleObj = this.add.text(400, 400, '🪨', { fontSize: '80px' });
// 不设置速度，固定在屏幕上
```

## 最终解决方案

障碍物现在应该：
1. 在正确的跑道上生成（x=250/400/550）
2. 从屏幕下方（y=700）出现
3. 向上移动到目标位置（y=380-510）
4. 停留在目标位置等待玩家碰撞
5. 离开屏幕后被清理

如果仍然看不到障碍物，请检查：
- 浏览器控制台是否有错误
- Phaser游戏画布是否正确渲染
- 游戏状态是否为'playing'
- 障碍物生成计时器是否正常工作
