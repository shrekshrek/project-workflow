# 架构决策记录（ADR）

## 什么时候写 ADR

改变架构或模块边界、形成跨功能的长期技术决策、取代或直接冲突于已有 Accepted 或 Proposed ADR 时，创建 ADR（`ADR_REQUIRED`）。
单功能选择和影响交付的临时方案留在活动 `spec.md` 或已有附件。个人偏好留在 `CLAUDE.local.md`。

## 命名约定

编号递增且不复用，标题用 kebab-case，例如 `0001-storage-engine.md`。

## 写法

按需使用 `project-init/resources/template/docs/adr/0000-template.md`，手工操作可从源库 `template/` 取用。
记录背景、决定、备选方案和后果，关联功能只引用这份依据。项目目录不保留空模板。

Accepted 后冻结正文。推翻决定时新建 ADR，经批准后仅将旧记录的状态改为 `Superseded by NNNN`。
用 `spec-quality-check` 核对适用引用，用 `spec-revise` 处理替代关系。归档或整理现状时核对 Accepted ADR。记录不会因年限或引用次数自动失效。
