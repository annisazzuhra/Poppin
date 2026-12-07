@echo off
setlocal
cd /d "%~dp0"
where javac >nul 2>&1 || (echo JDK 17 atau lebih baru belum tersedia di PATH. & pause & exit /b 1)
if not exist out mkdir out
javac -encoding UTF-8 --release 17 -d out src\*.java
if errorlevel 1 (pause & exit /b 1)
java -cp "out;lib/*" Main %*
if errorlevel 1 pause
