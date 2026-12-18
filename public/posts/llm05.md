---
title: "主流模型架构及新型架构-DataWhale大语言模型05"
date: "2025-03-22"
category: "语言模型"
tags: ["LLM", "架构演进", "Transformer", "MoE"]
heat: 3295
comments: 0
summary: "在预训练语言模型时代，自然语言处理领域广泛采用了预训练 + 微调的范式，并诞生了以 BERT 为代表的编码器架构、以 GPT 为代表的解码器架构。本篇笔记将主要介绍解码器架构及长上下文模型。"
cover: "https://imgapi.xl0408.top/index.php?postid=43&type=url&itype=image"
---

在预训练语言模型时代，自然语言处理领域广泛采用了预训练 + 微调的范式，并诞生了以 BERT 为代表的编码器 (Encoder-only) 架构、以 GPT 为代表的解码器 (Decoder-only) 架构和以 T5 为代表的编码器-解码器 (Encoder-decoder) 架构的大规模预训练语言模型。

本篇笔记将主要介绍解码器架构及长上下文模型演化过程。

# 一、主流解码器架构

现代主流大语言模型几乎全线收敛于 Decoder-only 架构：
1. **Dense 模型**：参数全部参与每次 Token 的前向计算（如 LLaMA 系列）。
2. **MoE (Mixture of Experts) 架构**：每个 Token 仅路由激活部分专家网络，大幅降低推理算力开销（如 DeepSeek-V3 / Mixtral）。

# 二、长上下文 (Long Context) 扩展技术

- **RoPE (Rotary Position Embedding) 扩展**：YaRN、NTK-aware Scaled RoPE。
- **KV Cache 优化**：MQA (Multi-Query Attention)、GQA (Grouped-Query Attention)、MLA (Multi-head Latent Attention)。
