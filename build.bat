@echo off
rem Build ProductPlanner.exe va chep ra goc repo. "build.bat thu" = chay vi du cua so (S3).
cd /d "%~dp0rust" || exit /b 1
if /i "%1"=="thu" ( cargo run --release -p productplanner --example thu_cua_so & exit /b )
cargo build --release -p productplanner || exit /b 1
copy /Y "target\release\ProductPlanner.exe" "..\ProductPlanner.exe" >nul || exit /b 1
echo Da build: %~dp0ProductPlanner.exe
