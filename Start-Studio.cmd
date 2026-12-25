@echo off
cd /d "%~dp0"
dotnet run --project "%~dp0Gmmk3HeStudio.csproj"
if errorlevel 1 (
  echo Failed to start GMMK 3 HE Studio. Install .NET 10 SDK or use a GitHub Release zip.
  pause
)
