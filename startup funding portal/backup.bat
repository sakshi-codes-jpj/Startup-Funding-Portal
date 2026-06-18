@echo off
echo ========================================
echo   InvestBridge Project Backup
echo ========================================

set BACKUP_DIR=%USERPROFILE%\Desktop\InvestBridge_Backup_%date:~-4,4%%date:~-7,2%%date:~-10,2%_%time:~0,2%%time:~3,2%%time:~6,2%
set BACKUP_DIR=%BACKUP_DIR: =0%
set PROJECT_DIR=C:\xampp\htdocs\startup funding portal
set MYSQL_BIN=C:\xampp\mysql\bin

echo Creating backup folder: %BACKUP_DIR%
mkdir "%BACKUP_DIR%"
mkdir "%BACKUP_DIR%\project_files"

echo.
echo [1/3] Copying project files...
xcopy "%PROJECT_DIR%" "%BACKUP_DIR%\project_files" /E /I /H /Y /EXCLUDE:"%PROJECT_DIR%\backup_exclude.txt" >nul 2>&1
echo Done.

echo.
echo [2/3] Dumping MySQL database...
"%MYSQL_BIN%\mysqldump.exe" -u root --no-tablespaces investbridge > "%BACKUP_DIR%\investbridge_database.sql" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Database dump successful.
) else (
    echo WARNING: Database dump failed. MySQL may not be running.
    echo You can manually dump later using:
    echo   mysqldump -u root investbridge ^> investbridge_database.sql
)

echo.
echo [3/3] Creating ZIP archive...
powershell -Command "Compress-Archive -Path '%BACKUP_DIR%' -DestinationPath '%USERPROFILE%\Desktop\InvestBridge_Backup.zip' -Force"
if %ERRORLEVEL% EQU 0 (
    echo ZIP created: %USERPROFILE%\Desktop\InvestBridge_Backup.zip
    rmdir /s /q "%BACKUP_DIR%"
) else (
    echo ZIP failed. Backup folder kept at: %BACKUP_DIR%
)

echo.
echo ========================================
echo   Backup Complete!
echo   File: %USERPROFILE%\Desktop\InvestBridge_Backup.zip
echo ========================================
pause
