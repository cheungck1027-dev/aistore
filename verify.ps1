# ============================================================
#  AIHub - 自動驗證腳本 (Windows PowerShell)
#  用法 (喺 aistore 資料夾): powershell -ExecutionPolicy Bypass -File verify.ps1
# ============================================================

$ErrorActionPreference = "Continue"
Set-Location -Path $PSScriptRoot

$results = @()
$pass = 0
$fail = 0

function Step {
    param($name, [scriptblock]$block)
    Write-Host ""
    Write-Host "[$($script:stepNum)/7] $name..." -ForegroundColor Cyan
    $script:stepNum++
    try {
        $ok = & $block
        if ($ok) { $script:pass++; Write-Host "  OK" -ForegroundColor Green }
        else { $script:fail++; Write-Host "  FAIL" -ForegroundColor Red }
    } catch {
        $script:fail++
        Write-Host "  ERROR: $_" -ForegroundColor Red
    }
}

$script:stepNum = 1

Write-Host ""
Write-Host "================================================================" -ForegroundColor Yellow
Write-Host "  AIHub - 自動驗證 (Windows PowerShell)" -ForegroundColor Yellow
Write-Host "================================================================" -ForegroundColor Yellow

# 1. Node.js
Step "Check Node.js & npm" {
    $v = node -v 2>$null
    if (-not $v) { Write-Host "  Node not installed. Get it from https://nodejs.org" -ForegroundColor Red; return $false }
    Write-Host "  Node: $v"
    $npm = npm -v 2>$null
    Write-Host "  npm:  $npm"
    return $true
}

# 2. Dependencies
Step "Check node_modules" {
    if (-not (Test-Path "node_modules")) {
        Write-Host "  Running npm install (first time takes 2-3 min)..."
        npm install 2>&1 | Out-Null
        return (Test-Path "node_modules")
    }
    $count = (Get-ChildItem "node_modules" -Directory).Count
    Write-Host "  $count packages present"
    return $true
}

# 3. env
Step "Check .env.local" {
    if (-not (Test-Path ".env.local")) {
        Write-Host "  .env.local missing — creating from .env.example (dummy values)"
        Copy-Item ".env.example" ".env.local" -Force
        Write-Host "  ⚠  replace dummy keys with real Supabase/Stripe keys before production"
    } else {
        Write-Host "  .env.local exists"
    }
    return $true
}

# 4. TypeScript
Step "TypeScript type check" {
    $out = & npx tsc --noEmit 2>&1
    $exit = $LASTEXITCODE
    if ($exit -eq 0) {
        Write-Host "  0 type errors"
        return $true
    } else {
        Write-Host "  Errors:"
        $out | Select-Object -First 10 | ForEach-Object { Write-Host "    $_" -ForegroundColor Yellow }
        return $false
    }
}

# 5. ESLint
Step "ESLint" {
    $env:NEXT_TELEMETRY_DISABLED = "1"
    $out = & npx next lint 2>&1 | Out-String
    $hasError = $out -match "Error:"
    if ($hasError) {
        Write-Host "  Lint errors detected:"
        $out -split "`n" | Where-Object { $_ -match "Error:" } | Select-Object -First 5 | ForEach-Object { Write-Host "    $_" -ForegroundColor Yellow }
        return $false
    } else {
        Write-Host "  Lint pass (warnings ignored)"
        return $true
    }
}

# 6. Production build
Step "Production build (next build) — 2-5 min" {
    $env:NEXT_TELEMETRY_DISABLED = "1"
    Write-Host "  building..." -ForegroundColor DarkGray
    $buildOut = & npm run build 2>&1 | Out-String
    $exit = $LASTEXITCODE
    # Show last 20 lines
    $lines = $buildOut -split "`n"
    $lines | Select-Object -Last 20 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
    if ($exit -ne 0) { return $false }
    return (Test-Path ".next\BUILD_ID")
}

# 7. Artifacts check
Step "Verify routes compiled" {
    $checks = @(
        ".next\BUILD_ID",
        ".next\server\app\[locale]\browse\page.js",
        ".next\server\app\[locale]\tool\[slug]\page.js",
        ".next\server\app\[locale]\creator\page.js",
        ".next\server\app\api\checkout\route.js",
        ".next\server\app\api\webhooks\stripe\route.js"
    )
    $missing = 0
    foreach ($c in $checks) {
        if (Test-Path $c) {
            Write-Host "  ✓ $c" -ForegroundColor Green
        } else {
            Write-Host "  ✗ $c missing" -ForegroundColor Red
            $missing++
        }
    }
    return ($missing -eq 0)
}

# Summary
Write-Host ""
Write-Host "================================================================" -ForegroundColor Yellow
Write-Host "  Summary: $pass passed / $fail failed" -ForegroundColor Yellow
Write-Host "================================================================" -ForegroundColor Yellow
Write-Host ""

if ($fail -eq 0) {
    Write-Host "  ✅ All checks PASSED. Ready for deploy." -ForegroundColor Green
    Write-Host ""
    Write-Host "  Next:" -ForegroundColor Cyan
    Write-Host "    1. Fill real Supabase/Stripe keys in .env.local"
    Write-Host "    2. npm run dev   # test locally at http://localhost:3000"
    Write-Host "    3. git push; import on Vercel"
    Write-Host "    4. See DEPLOYMENT.md for full deploy steps"
} else {
    Write-Host "  ⚠ Some checks failed. Fix errors above before deploy." -ForegroundColor Red
}
Write-Host ""
Read-Host "Press Enter to exit"
