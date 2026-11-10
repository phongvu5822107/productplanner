@echo off
rem Build ProductPlanner.exe (backend Rust) va chep ra goc thu muc.
rem Truoc khi chay: thoat han app (chuot phai icon khay, chon Thoat han) - Windows khong ghi de duoc exe dang mo.
cd /d "%~dp0rust" || exit /b 1
cargo build --release --bin ProductPlanner || exit /b 1
copy /Y "target\release\ProductPlanner.exe" "..\ProductPlanner.exe" >nul || exit /b 1
echo Da build: %~dp0ProductPlanner.exe
