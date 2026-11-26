@echo off
setlocal

pushd "%~dp0"

set "CONFIG=Debug"
if not "%~1"=="" set "CONFIG=%~1"

echo Building LibraryManagement solution (%CONFIG%)...
dotnet build "LibraryManagement.sln" -c "%CONFIG%"
set "EXIT_CODE=%ERRORLEVEL%"

popd
exit /b %EXIT_CODE%
