@echo off
title AIHub - Deploy Setup
cd "C:\Users\User\Desktop\AI_SHARE\AIStore_NextJS_Project_v2\aistore"
echo.
echo Step 1: Initialize Git...
git init
git branch -M main
echo.
echo Step 2: Add all files...
git add -A
echo.
echo Step 3: First commit...
git commit -m "Initial commit: AIHub AI Marketplace"
echo.
echo Done! Now:
echo  1. Go to https://github.com/new and create a NEW repo called "aihub"
echo  2. Copy the repo URL (e.g. https://github.com/YOUR_NAME/aihub.git)
echo  3. Run this command (replace YOUR_NAME):
echo     git remote add origin https://github.com/YOUR_NAME/aihub.git
echo     git push -u origin main
echo.
pause
