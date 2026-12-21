@echo off
setlocal enabledelayedexpansion

pushd "%~dp0.."

set "SKIP_METRICS=0"
set "AUTO_PUSH=0"
for %%A in (%*) do (
    if /I "%%~A"=="--skip-metrics" set "SKIP_METRICS=1"
    if /I "%%~A"=="--push" set "AUTO_PUSH=1"
)

echo ========================================
echo  Homepage One-Click Update
echo ========================================

if "%GITHUB_TOKEN%"=="" (
    where gh >nul 2>nul
    if !errorlevel! equ 0 (
        for /f "delims=" %%T in ('gh auth token 2^>nul') do set "GITHUB_TOKEN=%%T"
    )
)

echo.
echo [1/5] Syncing with origin/main...
node scripts/sync.cjs
if !errorlevel! neq 0 goto :fail

if "%SKIP_METRICS%"=="0" (
    echo.
    echo [2/5] Updating GitHub stars and Google Scholar citations...
    node scripts/update-metrics.cjs
    if !errorlevel! neq 0 (
        echo [ERROR] update-metrics.cjs failed.
        goto :fail
    )
) else (
    echo.
    echo [2/5] Skipping metrics update ^(--skip-metrics^).
)

echo.
echo [3/5] Building static site and SEO/GEO files...
node scripts/build.cjs
if !errorlevel! neq 0 (
    echo [ERROR] build.cjs failed.
    goto :fail
)

echo.
echo [4/5] Running validation checks...
node scripts/build.cjs --check
if !errorlevel! neq 0 goto :fail
node scripts/check.cjs
if !errorlevel! neq 0 goto :fail

echo.
echo [5/5] Git status:
git status -s

set "HAS_CHANGES="
for /f "delims=" %%L in ('git status --porcelain') do set "HAS_CHANGES=1"

if not defined HAS_CHANGES (
    echo No uncommitted changes.
    goto :done
)

if "%AUTO_PUSH%"=="1" (
    set "DO_PUSH=y"
) else (
    echo.
    set /p "DO_PUSH=Commit and push all changes to origin/main? [y/N]: "
)

if /I "%DO_PUSH%"=="y" (
    set "COMMIT_MSG=chore: update homepage"
    if "%AUTO_PUSH%"=="0" (
        set /p "CUSTOM_MSG=Commit message [default: chore: update homepage]: "
        if not "!CUSTOM_MSG!"=="" set "COMMIT_MSG=!CUSTOM_MSG!"
    )
    git add -A
    git commit -m "!COMMIT_MSG!"
    if !errorlevel! neq 0 goto :fail
    git push origin main
    if !errorlevel! neq 0 goto :fail
    echo.
    echo [OK] Pushed to origin/main successfully.
) else (
    echo.
    echo [OK] Local build complete ^(not pushed^).
)

:done
popd
if "%AUTO_PUSH%"=="0" pause
exit /b 0

:fail
popd
echo.
echo [FAILED] Update aborted. See errors above.
if "%AUTO_PUSH%"=="0" pause
exit /b 1
