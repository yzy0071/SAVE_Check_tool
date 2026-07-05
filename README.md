# SAVE Check Tool

自动监控 [USCIS SAVE Case Check](https://save.uscis.gov/save/app/client/ui/case-check) 状态。当状态变为 **Return to Agency** 时，通过邮件和短信通知你。

## 功能

- 命令行一次性配置，之后后台每小时自动检查
- 使用 Playwright 模拟浏览器操作（点击 Agree → 填写 Case Number → 提交）
- 状态变化时发送邮件（SMTP）和短信（Twilio）
- 避免重复通知（同一状态只通知一次）

## 环境要求

- Node.js 18+
- npm

## 安装

```bash
git clone https://github.com/yzy0071/SAVE_Check_tool.git
cd SAVE_Check_tool
npm install
npx playwright install chromium
```

## 使用

### 1. 首次配置

```bash
npm run setup
```

按提示输入：

- Verification Case Number
- 出生日期（月 / 日 / 年）
- 检查间隔（默认 60 分钟）
- 邮件 SMTP 配置（可选）
- Twilio 短信配置（可选）

配置会保存到 `config.json`（已在 `.gitignore` 中，不会提交到 Git）。

### 2. 启动监控

```bash
npm start
```

程序会立即检查一次，之后按设定间隔持续运行。按 `Ctrl+C` 停止。

### 3. 手动检查一次

```bash
npm run check
```

## 邮件配置示例（Gmail）

1. 开启 Google 账号的两步验证
2. 生成 [App Password](https://myaccount.google.com/apppasswords)
3. Setup 时填写：
   - SMTP host: `smtp.gmail.com`
   - Port: `587`
   - secure: `n`
   - 用户名: 你的 Gmail
   - 密码: App Password

## 短信配置（Twilio）

1. 注册 [Twilio](https://www.twilio.com/)
2. 获取 Account SID、Auth Token
3. 购买或使用试用号码作为 From
4. Setup 时填入你的手机号（含国家码，如 `+14155551234`）

## 配置文件

也可复制 `config.example.json` 为 `config.json` 手动编辑：

```bash
cp config.example.json config.json
```

## 后台长期运行（可选）

使用 `pm2` 保持进程常驻：

```bash
npm install -g pm2
pm2 start npm --name save-check -- start
pm2 save
```

## 项目结构

```
SAVE_Check_tool/
├── src/
│   ├── index.js      # 入口 & 定时调度
│   ├── setup.js      # 交互式配置
│   ├── checker.js    # Playwright 自动化
│   ├── notify.js     # 邮件 & 短信
│   ├── run-once.js   # 单次检查逻辑
│   └── config.js     # 配置读写
├── config.example.json
└── package.json
```

## 免责声明

本工具仅供个人便利使用，不隶属于 USCIS 或 DHS。请合理设置检查频率，避免对政府网站造成过大负担。
