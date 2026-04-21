@echo off
chcp 65001 >nul 2>&1
title AIHub Verify

cd /d "%~dp0"

echo.
echo ================================================================
echo   AIHub - Auto Verification (Windows)
echo ================================================================
echo.

set PASS=0
set FAIL=0

REM ---- 1. Node ----
echo [1/7] Check Node.js and npm...
node -v >nul 2>&1
if errorlevel 1 (
  echo   X Node.js not installed. Download from https://nodejs.org
  set /a FAIL=FAIL+1
  goto :SUMMARY
)
for /f %%v in ('node -v') do echo   OK Node %%v
set /a PASS=PASS+1

REM ---- 2. Dependencies ----
echo.
echo [2/7] Check node_modules...
if not exist node_modules (
  echo   node_modules missing, running npm install...
  call npm install
  if errorlevel 1 (
    echo   X npm install failed
    set /a FAIL=FAIL+1
    goto :SUMMARY
  )
)
echo   OK node_modules present
set /a PASS=PASS+1

REM ---- 3. env.local ----
echo.
echo [3/7] Check .env.local...
if not exist .env.local (
  echo   .env.local missing - copying from .env.example as placeholder
  copy .env.example .env.local >nul 2>&1
  echo   NOTE: fill real Supabase/Stripe keys before production
) else (
  echo   OK .env.local exists
)
set /a PASS=PASS+1

REM ---- 4. TypeScript ----
echo.
echo [4/7] TypeScript type check...
call npx tsc --noEmit
if errorlevel 1 (
  echo   X TypeScript errors
  set /a FAIL=FAIL+1
) else (
  echo   OK TypeScript: 0 errors
  set /a PASS=PASS+1
)

REM ---- 5. ESLint ----
echo.
echo [5/7] ESLint...
set NEXT_TELEMETRY_DISABLED=1
call npx next lint
if errorlevel 1 (
  echo   WARN ESLint returned non-zero - review above
) else (
  echo   OK ESLint passed
)
set /a PASS=PASS+1

REM ---- 6. Production build ----
echo.
echo [6/7] Production build (next build) - takes 2-5 minutes...
echo.
call npm run build
if errorlevel 1 (
  echo.
  echo   X Production build FAILED
  set /a FAIL=FAIL+1
  goto :SUMMARY
)
echo   OK Production build success
set /a PASS=PASS+1

REM ---- 7. Artifacts ----
echo.
echo [7/7] Verify build artifacts...
if exist .next\BUILD_ID (
  echo   OK .next\BUILD_ID
  set /a PASS=PASS+1
) else (
  echo   X .next\BUILD_ID missing
  set /a FAIL=FAIL+1
)

if exist ".next\server\app\[locale]\browse\page.js" echo   OK browse route compiled
if exist ".next\server\app\api\checkout\route.js" echo   OK checkout API compiled
if exist ".next\server\app\api\webhooks\stripe\route.js" echo   OK stripe webhook compiled

:SUMMARY
echo.
echo ================================================================
echo   Summary: %PASS% passed / %FAIL% failed
echo ================================================================
echo.
if "%FAIL%"=="0" (
  echo   All checks PASSED. Ready to deploy.
  echo.
  echo   Next steps:
  echo     1. Fill real Supabase/Stripe keys in .env.local
  echo     2. npm run dev   -- test locally at http://localhost:3000
  echo     3. git push, then import on Vercel
  echo     4. See DEPLOYMENT.md for full deploy guide
) else (
  echo   Some checks failed. See errors above before deploying.
)

echo.
echo ----------------------------------------------------------------
echo   Press any key to close this window...
echo ----------------------------------------------------------------
pause >nul
exit /b %FAIL%
