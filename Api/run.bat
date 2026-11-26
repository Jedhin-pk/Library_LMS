@echo off
setlocal

pushd "%~dp0"

echo Starting LibraryMangement.API...
dotnet run --project "src\LibraryMangement.API\LibraryMangement.API.csproj" %*
set "EXIT_CODE=%ERRORLEVEL%"

popd
exit /b %EXIT_CODE%
