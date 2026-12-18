---
title: "在Obsidian用dataviewjs做可视化图表(双Y轴折线图为例)"
date: "2025-01-21"
category: "工具技巧"
tags: ["Obsidian", "Dataviewjs", "可视化", "Chart.js"]
heat: 4278
comments: 0
summary: "图表插件选了插件库里下载量最大的charts。通过 dataviewjs 动态聚合笔记元数据并绘制双 Y 轴折线走势图。"
cover: "https://imgapi.xl0408.top/index.php?postid=38&type=url&itype=image"
---

# 概述

在 Obsidian 知识管理系统中，`dataviewjs` 结合 `obsidian-charts` 插件能够将零散的 Frontmatter 统计数据转化为极具洞察力的可视化图表。

# 核心代码示例

在 Obsidian 笔记中插入如下代码块：

```javascript
const pages = dv.pages('"DailyNotes"').where(p => p.weight && p.sleepHours).sort(p => p.file.name);

const dates = pages.map(p => p.file.name.substring(5)).array();
const weights = pages.map(p => p.weight).array();
const sleeps = pages.map(p => p.sleepHours).array();

const chartData = {
    type: 'line',
    data: {
        labels: dates,
        datasets: [{
            label: '体重 (kg)',
            data: weights,
            borderColor: '#fe9600',
            yAxisID: 'y1'
        }, {
            label: '睡眠时间 (h)',
            data: sleeps,
            borderColor: '#3498db',
            yAxisID: 'y2'
        }]
    }
};

window.renderChart(chartData, this.container);
```
