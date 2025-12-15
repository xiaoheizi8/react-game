# 🛣️ 倒霉熊跑酷 - 路由系统指南

## 📋 路由结构

游戏采用 **React Router v6** 实现单页应用（SPA）路由系统，提供流畅的页面切换体验。

### 路由表

| 路径 | 组件 | 功能描述 |
|------|------|----------|
| `/` | HomePage | 首页/主菜单 |
| `/game` | GamePage | 游戏主界面 |
| `/shop` | ShopPage | 商店/升级系统 |
| `/achievements` | AchievementsPage | 成就系统 |
| `/guide` | GuidePage | 游戏指南 |

---

## 🏠 首页 (HomePage)

**路径**: `/`

### 功能
- 游戏标题和Logo展示
- 操作说明
- 货币显示（金币、金螺丝、蜂蜜罐）
- 最高分显示
- 导航按钮

### 导航选项
- **开始游戏** → `/game`
- **商店** → `/shop`
- **成就** → `/achievements`
- **指南** → `/guide`

### 特点
- 温暖的橙黄色渐变背景
- 响应式设计（PC/移动端适配）
- 动画效果（倒霉熊跳动）

---

## 🎮 游戏页面 (GamePage)

**路径**: `/game`

### 功能
- Phaser游戏画布渲染
- 游戏HUD显示
- 移动端触摸控制
- 暂停/游戏结束弹窗

### 游戏初始化
```typescript
useEffect(() => {
  // 初始化Phaser游戏
  gameRef.current = new Phaser.Game(gameConfig);
  
  // 自动开始游戏
  setTimeout(() => {
    setGameState('playing');
  }, 100);
}, []);
```

### 游戏状态
- **playing**: 游戏进行中
- **paused**: 游戏暂停
- **gameover**: 游戏结束

### 返回首页
- 暂停菜单 → 返回首页
- 游戏结束 → 返回首页

---

## 🏪 商店页面 (ShopPage)

**路径**: `/shop`

### 功能
- 显示所有可升级项目
- 货币余额显示
- 升级进度条
- 升级按钮（金币不足时禁用）

### 升级项目
1. **磁铁时长** - 延长磁铁道具持续时间
2. **火箭燃料** - 延长火箭背包飞行时间
3. **初始保护罩** - 游戏开始时自动获得保护罩

### 升级机制
- 每次升级消耗金币
- 升级成本随等级递增
- 最高等级：10级

### 导航
- **返回首页** → `/`

---

## 🏆 成就页面 (AchievementsPage)

**路径**: `/achievements`

### 功能
- 显示所有成就列表
- 完成度统计
- 进度条显示
- 已完成成就标记

### 成就类型
- **每日挑战**：收集金币、躲避障碍、得分目标
- **长期成就**：累计奔跑距离、总金币数、复活次数

### 成就状态
- ✅ **已完成**：黄色背景，显示完成标记
- ⏳ **进行中**：灰色背景，显示进度

### 导航
- **返回首页** → `/`

---

## 📖 指南页面 (GuidePage)

**路径**: `/guide`

### 功能
- 操作指南（PC/移动端）
- 倒霉值系统说明
- 障碍物类型介绍
- 道具系统说明
- 三维跑道机制
- 经济系统介绍
- 高分技巧

### 内容模块
1. **操作指南** 🎮
   - PC端键盘操作
   - 移动端触摸操作

2. **倒霉值系统** 😱
   - 增加/减少机制
   - 三种状态效果
   - 因祸得福机制

3. **障碍物类型** 🚧
   - 城市主题（5种）
   - 森林主题（5种）
   - 雪地主题（4种）
   - 特殊障碍（2种）

4. **道具系统** 🎁
   - 主动道具（4种）
   - 被动道具（3种）

5. **三维跑道** 🛣️
   - 左中右三条跑道
   - 二段跳机制

6. **经济系统** 💰
   - 三种货币
   - 永久升级

7. **高分技巧** 🏆
   - 连击系统
   - 完美跳跃
   - 道具组合

### 导航
- **返回首页** → `/`

---

## 🔄 路由导航实现

### 使用 useNavigate Hook

```typescript
import { useNavigate } from 'react-router-dom';

function Component() {
  const navigate = useNavigate();
  
  const handleClick = () => {
    navigate('/path');
  };
  
  return <button onClick={handleClick}>导航</button>;
}
```

### 路由配置

```typescript
// App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/game" element={<GamePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="/guide" element={<GuidePage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

## 🎨 页面设计风格

### 首页 (HomePage)
- **背景**: 橙黄色渐变 (`from-orange-400 to-yellow-300`)
- **主题**: 温暖、欢快
- **元素**: 倒霉熊emoji、货币显示、导航按钮

### 游戏页面 (GamePage)
- **背景**: 天空蓝渐变 (`from-sky-400 to-sky-200`)
- **主题**: 清新、动感
- **元素**: Phaser画布、HUD、移动控制

### 商店页面 (ShopPage)
- **背景**: 橙黄色渐变 (`from-orange-400 to-yellow-300`)
- **主题**: 商业、升级
- **元素**: 升级卡片、进度条、货币显示

### 成就页面 (AchievementsPage)
- **背景**: 紫粉色渐变 (`from-purple-400 to-pink-300`)
- **主题**: 荣誉、成就
- **元素**: 成就卡片、完成度统计

### 指南页面 (GuidePage)
- **背景**: 蓝青色渐变 (`from-blue-400 to-cyan-300`)
- **主题**: 教育、帮助
- **元素**: 信息卡片、图标说明

---

## 📱 响应式设计

所有页面都支持响应式设计，适配不同屏幕尺寸：

### 断点
- **移动端**: < 768px
- **PC端**: ≥ 768px

### 适配策略
- 使用Tailwind CSS的响应式类（`md:`前缀）
- 字体大小自适应
- 按钮和卡片尺寸调整
- 移动端显示触摸控制

### 示例
```tsx
<h1 className="text-4xl md:text-5xl font-bold">
  倒霉熊跑酷
</h1>
```

---

## 🔧 状态管理

### Zustand Store
游戏使用Zustand进行全局状态管理，路由切换时状态保持：

```typescript
// 游戏状态
gameState: 'menu' | 'playing' | 'paused' | 'gameover' | 'shop'

// 统计数据
stats: {
  score: number;
  coins: number;
  distance: number;
  // ...
}

// 货币
currency: {
  coins: number;
  screws: number;
  honey: number;
}
```

### 状态持久化
使用 `zustand/middleware` 的 `persist` 中间件，数据保存在 `localStorage`：

```typescript
persist(
  (set, get) => ({
    // store implementation
  }),
  {
    name: 'unlucky-bear-game',
  }
)
```

---

## 🚀 性能优化

### 路由懒加载
未来可以使用React.lazy实现路由懒加载：

```typescript
const GamePage = lazy(() => import('./pages/GamePage'));
```

### Phaser实例管理
游戏页面离开时自动销毁Phaser实例：

```typescript
useEffect(() => {
  return () => {
    if (gameRef.current) {
      gameRef.current.destroy(true);
      gameRef.current = null;
    }
  };
}, []);
```

### 避免重复渲染
使用React.memo和useCallback优化组件性能。

---

## 🐛 常见问题

### Q: 游戏页面返回首页后再进入，游戏无法启动？
**A**: 使用 `window.location.reload()` 重新加载页面，确保Phaser实例正确初始化。

### Q: 路由切换时状态丢失？
**A**: 使用Zustand的persist中间件，状态会自动保存到localStorage。

### Q: 移动端触摸控制不响应？
**A**: 检查 `isMobile` 状态是否正确检测，确保触摸事件正确绑定。

### Q: 页面刷新后路由丢失？
**A**: 使用BrowserRouter，确保服务器配置支持SPA路由（所有路径返回index.html）。

---

## 📊 路由流程图

```
┌─────────────┐
│   首页 (/)   │
└──────┬──────┘
       │
       ├─────────────────┐
       │                 │
       ▼                 ▼
┌─────────────┐   ┌─────────────┐
│ 游戏 (/game) │   │ 商店 (/shop) │
└──────┬──────┘   └──────┬──────┘
       │                 │
       │                 │
       ▼                 ▼
┌─────────────┐   ┌─────────────┐
│ 暂停/结束    │   │ 升级系统     │
└──────┬──────┘   └──────┬──────┘
       │                 │
       └────────┬────────┘
                │
                ▼
         ┌─────────────┐
         │  返回首页    │
         └─────────────┘

       ┌─────────────────────┐
       │ 成就 (/achievements) │
       └─────────────────────┘
                │
                ▼
         ┌─────────────┐
         │  返回首页    │
         └─────────────┘

       ┌─────────────┐
       │ 指南 (/guide)│
       └──────┬──────┘
              │
              ▼
       ┌─────────────┐
       │  返回首页    │
       └─────────────┘
```

---

## 🎯 总结

倒霉熊跑酷的路由系统采用React Router v6实现，提供了：

✅ **清晰的页面结构** - 5个主要页面，功能明确  
✅ **流畅的导航体验** - 无刷新页面切换  
✅ **状态持久化** - Zustand + localStorage  
✅ **响应式设计** - PC/移动端完美适配  
✅ **性能优化** - Phaser实例管理、避免内存泄漏  

通过合理的路由设计，游戏提供了完整的用户体验，从首页到游戏，从商店到成就，每个页面都有明确的功能和流畅的交互！

🐻💨 祝您游戏愉快！
