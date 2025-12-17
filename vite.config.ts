import path from "node:path";
import { defineConfig,Plugin } from "vite";
import { miaodaDevPlugin } from "miaoda-sc-plugin";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
        miaodaDevPlugin() as unknown as Plugin[], // ← 安全断言

    svgr({
      svgrOptions: {
        icon: true,
        exportType: "named",
        namedExport: "ReactComponent",
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // 提高代码分割的阈值，避免过多的小文件
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // 手动代码分割
        manualChunks: {
          // React 相关库
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // 游戏引擎
          'phaser': ['phaser'],
          // 3D 相关库
          'three-vendor': ['three', '@react-three/fiber', '@react-three/drei'],
          // UI 组件库
          'ui-vendor': ['framer-motion', 'lucide-react'],
          // 工具库
          'utils': ['zustand', 'd3', 'date-fns'],
        },
      },
    },
  },
});
