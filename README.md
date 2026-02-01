# 每日金句 (daily_quote)

用于发布每日金句卡片的 CMS 模板。

## 页面

- **首页**：日历视图，每个日期格子显示当日金句摘要；点击有金句的日期弹出当日卡片图，可左右切换前一天/后一天。
- **每日金句页**：单条金句详情，展示卡片图与正文。

## 使用说明

1. 在站点下创建子页面，选择「每日金句」模板。
2. 为每条金句设置**发布日期**（用于在日历上落在对应日期）、**标题**、**金句卡片图**（可选）、**正文**。
3. 首页会按月份展示日历，有金句的日期可点击查看弹窗，弹窗内可切换上/下一天。

## 本地开发

```bash
npm install
npm run dev   # 监听并编译 CSS/JS
# 或
npm run build # 单次编译
```

## 目录结构

- `templates/index.liquid` 首页（日历）
- `templates/page.liquid` 金句详情页
- `snippets/_quote_card.liquid` 金句卡片片段
- `src/controllers/quote_calendar_controller.js` 日历与弹窗逻辑
