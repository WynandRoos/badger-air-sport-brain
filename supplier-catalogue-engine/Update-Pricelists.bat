@echo off
title Badger Air Sport - Multi-Supplier Pricelist Converter
echo ===============================================================
echo   Badger Air Sport - Supplier Pricelist Converter ^& Pricer
echo ===============================================================
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Convert-Pricelists.ps1"
echo.
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] All CSV feeds and HTML catalogues have been updated!
) else (
    echo [ERROR] Something went wrong. Check the message above.
)
echo.
pause
