// 验证难度配置
const fs = require('fs');
const path = require('path');

console.log('🔍 验证难度系统实现...\n');

// 检查文件是否存在
const files = [
  'src/config/difficulty.ts',
  'src/components/DifficultySelector.tsx',
  'src/types/game.ts',
];

let allFilesExist = true;
files.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - 文件不存在`);
    allFilesExist = false;
  }
});

if (allFilesExist) {
  console.log('\n✅ 所有必需文件已创建');
  
  // 检查难度配置
  const difficultyConfig = fs.readFileSync(path.join(__dirname, 'src/config/difficulty.ts'), 'utf8');
  
  const difficulties = ['easy', 'normal', 'hard'];
  const params = ['gameSpeed', 'obstacleSpawnMin', 'obstacleSpawnMax', 'trapSpawnMin', 'trapSpawnMax', 'scorePerSecond', 'coinSpawnChance'];
  
  console.log('\n📊 难度配置验证：');
  difficulties.forEach(diff => {
    if (difficultyConfig.includes(diff)) {
      console.log(`  ✅ ${diff} 难度已配置`);
    } else {
      console.log(`  ❌ ${diff} 难度未配置`);
    }
  });
  
  console.log('\n⚙️ 参数验证：');
  params.forEach(param => {
    if (difficultyConfig.includes(param)) {
      console.log(`  ✅ ${param}`);
    } else {
      console.log(`  ❌ ${param}`);
    }
  });
  
  console.log('\n🎉 难度系统验证完成！');
  console.log('\n📝 测试步骤：');
  console.log('1. 访问 http://localhost:5173/');
  console.log('2. 点击"开始游戏"');
  console.log('3. 查看难度选择界面');
  console.log('4. 选择不同难度测试游戏');
  
} else {
  console.log('\n❌ 部分文件缺失，请检查实现');
}
