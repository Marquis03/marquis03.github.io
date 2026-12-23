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

if "%SKIP_METRICS%"=="0" (
    echo.
    echo [1/4] Updating GitHub stars and Google Scholar citations...
    node scripts/update-metrics.cjs
    if !errorlevel! neq 0 (
        echo [ERROR] update-metrics.cjs failed.
        goto :fail
    )
) else (
    echo.
    echo [1/4] Skipping metrics update ^(--skip-metrics^).
)

echo.
echo [2/4] Building static site and SEO/GEO files...
node scripts/build.cjs
if !errorlevel! neq 0 (
    echo [ERROR] build.cjs failed.
    goto :fail
)

echo.
echo [3/4] Running validation checks...
node scripts/build.cjs --check
if !errorlevel! neq 0 goto :fail
node scripts/check.cjs
if !errorlevel! neq 0 goto :fail

echo.
echo [4/4] Git status:
git status -s

set "HAS_CHANGES="
for /f "delims=" %%L in ('git status --porcelain') do set "HAS_CHANGES=1"

set "AHEAD_COUNT=0"
for /f "delims=" %%C in ('git rev-list --count origin/main..HEAD 2^>nul') do set "AHEAD_COUNT=%%C"

if not defined HAS_CHANGES (
    if "!AHEAD_COUNT!"=="0" (
        echo Working tree clean and up to date with origin/main.
        goto :done
    )
    echo No uncommitted changes, but local branch is !AHEAD_COUNT! commit^(s^) ahead of origin/main.
)

if "%AUTO_PUSH%"=="1" (
    set "DO_PUSH=y"
) else (
    echo.
    if defined HAS_CHANGES (
        set /p "DO_PUSH=Commit and push all changes to origin/main? [y/N]: "
    ) else (
        set /p "DO_PUSH=Push !AHEAD_COUNT! pending commit^(s^) to origin/main? [y/N]: "
    )
)

if /I not "%DO_PUSH%"=="y" (
    echo.
    echo [OK] Local build complete ^(not pushed^).
    goto :done
)

if defined HAS_CHANGES (
    set "COMMIT_MSG=chore: update homepage"
    if "%AUTO_PUSH%"=="0" (
        set /p "CUSTOM_MSG=Commit message [default: chore: update homepage]: "
        if not "!CUSTOM_MSG!"=="" set "COMMIT_MSG=!CUSTOM_MSG!"
    )
    git add -A
    git commit -m "!COMMIT_MSG!"
    if !errorlevel! neq 0 goto :fail
)

set "PUSH_ATTEMPT=0"
:retry_push
set /a "PUSH_ATTEMPT+=1"
git push origin main
if !errorlevel! equ 0 (
    echo.
    echo [OK] Pushed to origin/main successfully.
    goto :done
)
if "%AUTO_PUSH%"=="1" (
    if !PUSH_ATTEMPT! lss 3 (
        echo [WARN] git push failed ^(attempt !PUSH_ATTEMPT!/3^). Retrying in 3s...
        timeout /t 3 /nobreak >nul
        goto :retry_push
    )
    goto :fail
)
echo.
set "RETRY_PUSH=Y"
set /p "RETRY_PUSH=git push failed ^(timeout or network error^). Retry? [Y/n]: "
if /I "!RETRY_PUSH!"=="y" goto :retry_push
if "!RETRY_PUSH!"=="" goto :retry_push
goto :fail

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
