// 移动端触摸控制组件
import { useEffect, useRef } from 'react';

interface MobileControlsProps {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSwipeUp: () => void;
  onSwipeDown: () => void;
  onTap: () => void;
}

export function MobileControls({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  onTap,
}: MobileControlsProps) {
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
      };
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;
      const deltaTime = Date.now() - touchStartRef.current.time;

      const minSwipeDistance = 50;
      const maxTapTime = 200;

      // 判断是点击还是滑动
      if (Math.abs(deltaX) < minSwipeDistance && Math.abs(deltaY) < minSwipeDistance) {
        if (deltaTime < maxTapTime) {
          onTap();
        }
        touchStartRef.current = null;
        return;
      }

      // 判断滑动方向
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // 横向滑动
        if (deltaX > minSwipeDistance) {
          onSwipeRight();
        } else if (deltaX < -minSwipeDistance) {
          onSwipeLeft();
        }
      } else {
        // 纵向滑动
        if (deltaY > minSwipeDistance) {
          onSwipeDown();
        } else if (deltaY < -minSwipeDistance) {
          onSwipeUp();
        }
      }

      touchStartRef.current = null;
    };

    document.addEventListener('touchstart', handleTouchStart);
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, onTap]);

  return (
    <div className="fixed bottom-20 left-0 right-0 flex justify-center gap-4 z-40 md:hidden pointer-events-none">
      {/* 虚拟按钮提示 */}
      <div className="bg-white/80 rounded-2xl p-4 shadow-lg pointer-events-auto">
        <div className="text-center space-y-2">
          <div className="text-sm text-gray-600">触摸控制</div>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-start-2">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white text-xl">
                ↑
              </div>
              <div className="text-xs text-gray-600 mt-1">跳跃</div>
            </div>
            <div className="col-start-1 row-start-2">
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center text-white text-xl">
                ←
              </div>
              <div className="text-xs text-gray-600 mt-1">左道</div>
            </div>
            <div className="col-start-3 row-start-2">
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center text-white text-xl">
                →
              </div>
              <div className="text-xs text-gray-600 mt-1">右道</div>
            </div>
            <div className="col-start-2 row-start-3">
              <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center text-white text-xl">
                ↓
              </div>
              <div className="text-xs text-gray-600 mt-1">滑铲</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
