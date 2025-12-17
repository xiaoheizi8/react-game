// 游戏指南页面组件
import { useNavigate } from 'react-router-dom';

export function GuidePage() {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-blue-400 to-cyan-300 p-4 overflow-y-auto">
      <div className="max-w-4xl mx-auto my-8">
        <div className="bg-white/95 rounded-3xl shadow-2xl p-6 space-y-6">
          {/* 标题 */}
          <div className="text-center">
            <h2 className="text-4xl font-bold text-blue-600 mb-2">📖 游戏指南</h2>
            <p className="text-gray-600">掌握技巧，成为跑酷大师！</p>
          </div>

          {/* 操作指南 */}
          <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-2xl p-4 border-2 border-orange-200">
            <h3 className="text-2xl font-bold text-orange-600 mb-3">🎮 操作指南</h3>
            <div className="space-y-2 text-gray-700">
              <div className="flex items-center gap-2">
                <span className="text-2xl">⌨️</span>
                <div>
                  <strong>PC端：</strong>
                  <p>空格键 - 跳跃/二段跳</p>
                  <p>Shift键 - 滑铲</p>
                  <p>A/D键或←→ - 切换跑道</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">📱</span>
                <div>
                  <strong>移动端：</strong>
                  <p>上滑 - 跳跃/二段跳</p>
                  <p>下滑 - 滑铲</p>
                  <p>左右滑 - 切换跑道</p>
                  <p>点击 - 快速跳跃</p>
                </div>
              </div>
            </div>
          </div>

          {/* 倒霉值系统 */}
          <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-2xl p-4 border-2 border-red-200">
            <h3 className="text-2xl font-bold text-red-600 mb-3">😱 倒霉值系统</h3>
            <div className="space-y-2 text-gray-700">
              <p><strong>增加倒霉值：</strong>撞障碍物 +15</p>
              <p><strong>减少倒霉值：</strong>完美躲避 -10，吃幸运星⭐ -30</p>
              <div className="mt-3 space-y-2">
                <p>😊 <strong>正常状态（0-59）：</strong>标准游戏体验</p>
                <p>😰 <strong>小倒霉（60-89）：</strong>碰撞箱缩小10%，磁铁范围-20%</p>
                <p>😱 <strong>超大倒霉（≥90）：</strong>屏幕晃动，障碍频率+25%，但得分×1.5！</p>
              </div>
              <div className="mt-3 p-3 bg-yellow-100 rounded-lg">
                <p className="font-bold text-orange-600">💰 因祸得福：</p>
                <p>摔倒后0.5秒内撞障碍物会变成金币！</p>
              </div>
            </div>
          </div>

          {/* 障碍物 */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-4 border-2 border-green-200">
            <h3 className="text-2xl font-bold text-green-600 mb-3">🚧 障碍物类型</h3>
            <div className="space-y-3 text-gray-700">
              <div>
                <p className="font-bold text-lg">地面固定障碍物</p>
                <p>🔺 地刺、🪨 石头、🪵 木头、🧊 冰块</p>
                <p className="text-sm text-gray-600">固定在跑道上，随着前进越来越近，需要跳跃躲避</p>
              </div>
              <div>
                <p className="font-bold text-lg">横向飞行障碍物</p>
                <p>🚀 导弹、🐝 蜜蜂、🦅 老鹰、❄️ 雪花</p>
                <p className="text-sm text-gray-600">从屏幕右侧飞向跑道，需要提前切换跑道或跳跃躲避</p>
              </div>
              <div>
                <p className="font-bold text-lg">低矮障碍物</p>
                <p>📦 箱子、🌳 倒木、⛄ 雪人</p>
                <p className="text-sm text-gray-600">可以使用滑铲通过</p>
              </div>
              <div className="mt-3 p-3 bg-blue-100 rounded-lg">
                <p className="font-bold text-blue-600">💡 提示：</p>
                <p>导弹等飞行障碍物会横向飞来，观察轨迹及时切换跑道！</p>
                <p>地刺固定在跑道上，提前观察并切换到安全跑道！</p>
              </div>
            </div>
          </div>

          {/* 道具系统 */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-4 border-2 border-purple-200">
            <h3 className="text-2xl font-bold text-purple-600 mb-3">🎁 特殊道具系统</h3>
            <div className="space-y-3 text-gray-700">
              <div>
                <p className="font-bold text-lg">🚀 火箭背包</p>
                <p className="text-sm">飞行5秒，自动收集2.5米范围内金币，免疫地面障碍</p>
              </div>
              <div>
                <p className="font-bold text-lg">🧲 回旋金色磁铁</p>
                <p className="text-sm">金色圆环围绕玩家旋转5秒，自动吸附金币，可弹开一次陷阱</p>
              </div>
              <div>
                <p className="font-bold text-lg">🎲 幸运骰子</p>
                <p className="text-sm">从天而降，拾取后获得1-6倍积分加成，持续8秒</p>
              </div>
              <div>
                <p className="font-bold text-lg">🟧 弹射弹簧板</p>
                <p className="text-sm">踩上后弹射飞行，可跨越大型障碍</p>
              </div>
            </div>
          </div>

          {/* 陷阱系统 */}
          <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl p-4 border-2 border-red-200">
            <h3 className="text-2xl font-bold text-red-600 mb-3">⚠️ 陷阱系统</h3>
            <div className="space-y-3 text-gray-700">
              <div>
                <p className="font-bold text-lg">🥥 弹跳榴莲</p>
                <p className="text-sm">抛物线飞来，落地后产生臭雾（倒霉值+20，速度-30%，持续2秒）</p>
              </div>
              <div>
                <p className="font-bold text-lg">🔧 回旋扳手</p>
                <p className="text-sm">直线飞来后围绕玩家旋转，击中-30分+硬直0.6秒</p>
              </div>
              <div>
                <p className="font-bold text-lg">🚁 磁暴无人机</p>
                <p className="text-sm">∞字航线巡逻，发射探测区吸附玩家到空中1.2秒</p>
              </div>
              <div>
                <p className="font-bold text-lg">🧊 自跟踪冰锥</p>
                <p className="text-sm">红色阴影预警0.8秒后追踪落下，击中-50分+冻结1秒</p>
              </div>
              <div className="mt-3 p-3 bg-yellow-100 rounded-lg">
                <p className="font-bold text-orange-600">💡 提示：</p>
                <p>陷阱有复杂的物理轨迹，需要观察和预判！</p>
                <p>冰锥会预判玩家位置，速度越快越危险！</p>
              </div>
            </div>
          </div>

          {/* 三维跑道 */}
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-4 border-2 border-blue-200">
            <h3 className="text-2xl font-bold text-blue-600 mb-3">🛣️ 三维跑道系统</h3>
            <div className="space-y-2 text-gray-700">
              <p>游戏有<strong>左、中、右</strong>三条跑道</p>
              <p>🎯 <strong>地面障碍物：</strong>固定在某条跑道上，提前切换到安全跑道</p>
              <p>🚀 <strong>飞行障碍物：</strong>从右侧横向飞来，观察轨迹躲避</p>
              <p>💰 <strong>金币和道具：</strong>分布在不同跑道，需要切换跑道收集</p>
              <p className="font-bold text-blue-600">💡 二段跳：空中可以再次跳跃，躲避连续障碍！</p>
            </div>
          </div>

          {/* 经济系统 */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-4 border-2 border-yellow-200">
            <h3 className="text-2xl font-bold text-yellow-600 mb-3">💰 经济系统</h3>
            <div className="space-y-2 text-gray-700">
              <p><strong>三种货币：</strong></p>
              <p>🪙 金币 - 游戏中收集，用于升级</p>
              <p>🔩 金螺丝 - 完成段落（每1200米）获得</p>
              <p>🍯 蜂蜜罐 - 成就奖励，稀有道具</p>
              <p className="mt-2"><strong>永久升级：</strong></p>
              <p>在商店中使用金币购买永久升级</p>
              <p>磁铁时长、火箭燃料、初始保护罩</p>
            </div>
          </div>

          {/* 高分技巧 */}
          <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-2xl p-4 border-2 border-pink-200">
            <h3 className="text-2xl font-bold text-pink-600 mb-3">🏆 高分技巧</h3>
            <div className="space-y-2 text-gray-700">
              <p>1. 保持连击：连续收集10个金币激活2倍积分</p>
              <p>2. 完美跳跃：在障碍物附近跳跃减少倒霉值</p>
              <p>3. 利用超大倒霉：倒霉值≥90时得分×1.5</p>
              <p>4. 道具组合：磁铁+积分倍增器效果最佳</p>
              <p>5. 优先升级：磁铁时长提升金币收集效率</p>
            </div>
          </div>

          {/* 返回按钮 */}
          <button
            onClick={handleBack}
            className="w-full py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white text-xl font-bold rounded-full shadow-lg hover:scale-105 transition-transform"
          >
            返回首页
          </button>
        </div>
      </div>
    </div>
  );
}
