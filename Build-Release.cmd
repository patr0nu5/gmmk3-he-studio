@echo off
cd /d "%~dp0"
if exist "%~dp0publish\win-x64" rmdir /s /q "%~dp0publish\win-x64"
dotnet publish "%~dp0Gmmk3HeStudio.csproj" -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:EnableCompressionInSingleFile=true -p:DebugType=none -p:DebugSymbols=false -o "%~dp0publish\win-x64"
if errorlevel 1 (
  echo Build failed.
  pause
  exit /b 1
)
copy /y "%~dp0README.md" "%~dp0publish\win-x64\README.md" >nul
copy /y "%~dp0LICENSE" "%~dp0publish\win-x64\LICENSE" >nul
echo Built publish\win-x64\Gmmk3HeStudio.exe
