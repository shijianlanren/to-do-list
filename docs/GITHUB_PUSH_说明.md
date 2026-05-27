# 上传 GitHub（需您本人操作 3 分钟）

本地已准备好 git 提交，仓库名：**to-do-list**，用户名：**shijianlanren**。

> GitHub **不再支持用账号密码** 在命令行推送，请用 **Personal Access Token（PAT）**。

## 步骤 1：在 GitHub 网站建仓库

1. 打开 https://github.com/new  
2. Repository name：`to-do-list`  
3. 选 **Public**  
4. **不要**勾选 “Add a README”（本地已有）  
5. 点 **Create repository**

## 步骤 2：创建 Token

1. GitHub → 头像 → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**  
2. **Generate new token (classic)**  
3. 勾选 **repo**  
4. 生成后 **复制 token**（只显示一次）

## 步骤 3：推送（PowerShell）

```powershell
cd "c:\Users\Administrator\Desktop\to-do-list"
git branch -M main
git remote add origin https://github.com/shijianlanren/to-do-list.git
git push -u origin main
```

提示输入时：

- Username：`shijianlanren`  
- Password：**粘贴 Token**（不是登录密码）

## 步骤 4：验证

浏览器打开：https://github.com/shijianlanren/to-do-list  
应能看到 `backend`、`react`、`ToDoList` 三个目录。

## 安全提醒

您曾在对话里发送过 GitHub 密码，请尽快到 GitHub → **Change password** 修改密码，以后只用 Token。
