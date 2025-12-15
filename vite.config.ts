import path from "node:path";
import { defineConfig, Plugin } from "vite";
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
  server:{
    cors: true,
  },
  resolve: {

    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});