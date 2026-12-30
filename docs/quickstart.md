# Quickstart

先读项目的 `AGENTS.md`，按当前问题选必要动作，不必逐个运行命令。完整规则见 [actions](actions/README.md)。

## 开始一个项目

新旧项目都从 `project-init` 开始；它会按项目现状完成设置，必要时转入 `project-personalize`。不要为了讨论一个问题初始化全套文件。

项目级规划使用独立的 `project-blueprint`，但不是使用 Workflow 的前提。有已确认的 Blueprint 规划就引用，没有也能正常开发。

## 做一个功能

先从一个具体例子说清问题。助手查看相关代码和测试，必要时做获准的小范围试验，然后在对话里说明做法和影响。如果改动也会影响原有用户或数据，就用一个熟悉的场景说明前后差异。你同意这一步后，助手完成它，展示结果，再和你商量下一步。详见[开工前的沟通](actions/feature-init.md#feature-init)。

需要跨会话保留决定、追踪验收或更新产品域规格（Domain Spec）时用 `feature-init`。功能规格（Feature Spec）默认只用一个文件。

```text
docs/specs/changes/<NNN>-<slug>/spec.md
```

已有记录能覆盖需求就复用。简单改动可以省去功能规格。有记录时，`spec-quality-check` 检查它能否指导实施。见[功能规格指南](spec-driven.md)。

## 实现中发现新情况

普通实现细节或任务拆分可继续。发现范围、方案、权限、数据、成本或验收需要重要调整时，先解释影响和建议、确认后用 `spec-revise` 局部更新再继续。不要先扩建，也不要把失败的测试改成新的正确结果。

## 验证和交付

`feature-done` 检查本次改动，汇总测试、适用的独立审查和产品域规格状态，说明结果、偏差及查看方式。未通过时报告问题并结束本轮验收；READY 表示验证通过，仍可测试和反馈。按 [关闭授权](actions/feature-archive.md#closure-authorization) 使用 `feature-archive` 收尾；提交代码不等于关闭功能，补文档也不能让失败的检查变成通过。

了解当前规则时读产品域规格 `docs/specs/<area>.md` 和活动功能规格，追溯历史才读 `changes/archive/`。记录之间存在实际冲突时用 `spec-reconcile`；项目约定与代码或配置不符时用 `agents-md-revise`。

如果功能发现项目目标、范围、长期架构、数据所有权或安全边界需要改变，先暂停受影响工作，解决项目级决定并更新已有 Blueprint，不在功能规格里悄悄扩大范围。

## 宿主

各客户端的调用方式见 [跨工具说明](cross-tool-methodology.md#3-adapter-mapping)。不要让用户逐个输入命令才能完成一次自然的讨论、实现与交付。
