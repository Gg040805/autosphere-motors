@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.  See the NOTICE file
@REM distributed with this work for additional information
@REM regarding copyright ownership.  The ASF licenses this file
@REM to you under the Apache License, Version 2.0 (the
@REM "License"); you may not use this file except in compliance
@REM with the License.  You may obtain a copy of the License at
@REM
@REM    https://www.apache.org/licenses/LICENSE-2.0
@REM
@REM Unless required by applicable law or agreed to in writing,
@REM software distributed under the License is distributed on an
@REM "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
@REM KIND, either express or implied.  See the License for the
@REM specific language governing permissions and limitations
@REM under the License.
@REM ----------------------------------------------------------------------------

@REM ----------------------------------------------------------------------------
@REM Apache Maven Wrapper startup batch script, version 3.2.0
@REM
@REM Optional ENV vars
@REM   MVNW_REPOURL - repo url base for downloading maven distribution
@REM   MVNW_USERNAME/MVNW_PASSWORD - user and password for downloading maven
@REM   MVNW_VERBOSE - true: enable verbose log; others: silence the output
@REM ----------------------------------------------------------------------------

@IF "%__MVNW_ARG0_NAME__%"=="" (SET __MVNW_ARG0_NAME__=%~nx0)
@SET __MVNW_CMD__=
@SET __MVNW_ERROR__=
@SET __MVNW_PSMODULEP_SAVE=%PSModulePath%
@SET PSModulePath=
@FOR /F "usebackq tokens=1* delims==" %%A IN (`powershell -noprofile "& {$scriptDir='%~dp0'; $script='%__MVNW_ARG0_NAME__%'; icm -ScriptBlock ([Scriptblock]::Create((Get-Content -Raw '%~f0'))) -NoNewScope}"`) DO @(
  IF "%%A"=="MVN_CMD" (set __MVNW_CMD__=%%B) ELSE IF "%%A"=="ERROR_MESSAGE" (set __MVNW_ERROR__=%%B)
)
@SET PSModulePath=%__MVNW_PSMODULEP_SAVE%
@SET __MVNW_PSMODULEP_SAVE=
@SET __MVNW_ARG0_NAME__=
@SET MVNW_USERNAME=
@SET MVNW_PASSWORD=
@IF NOT "%__MVNW_CMD__%"=="" (%__MVNW_CMD__% %*)
@IF NOT "%__MVNW_ERROR__%"=="" (echo %__MVNW_ERROR__% 1>&2)
@IF NOT "%__MVNW_CMD__%"=="" (exit /B %ERRORLEVEL%)
@IF NOT "%__MVNW_ERROR__%"=="" (exit /B 1)
@echo Cannot start maven from wrapper 1>&2
@exit /B 1

:: ------------------------------------------------------------------------------------------------------------------
:: End of the shell script and the beginning of the PowerShell script that is embedded in this .cmd file.
:: The PowerShell script decides which version of Maven to install and downloads it if necessary, then prints the
:: path to the mvn.cmd it should invoke, in the form: MVN_CMD=<path to mvn.cmd>
:: ------------------------------------------------------------------------------------------------------------------

<#
.SYNOPSIS
Apache Maven Wrapper PowerShell script

.DESCRIPTION
This script determines the correct Maven distribution to download and use, downloading it if it is not already
present in the local Maven wrapper cache, then invokes it with any arguments passed through.
#>

Set-StrictMode -Version 1
$ErrorActionPreference = "Stop"

$distributionUrl = (Get-Content "$scriptDir/.mvn/wrapper/maven-wrapper.properties" | Select-String -Pattern "^distributionUrl=(.*)$").Matches.Groups[1].Value.Trim()
if (-not $distributionUrl) {
  Write-Output "ERROR_MESSAGE=cannot read distributionUrl property in $scriptDir/.mvn/wrapper/maven-wrapper.properties"
  exit 1
}

$distributionUrlName = $distributionUrl -replace '^.*/', ''
$distributionUrlNameMain = $distributionUrlName -replace '\.[^.]*$', '' -replace '-bin$', ''

$MAVEN_USER_HOME = if ($env:MAVEN_USER_HOME) { $env:MAVEN_USER_HOME } else { "$env:USERPROFILE\.m2" }

# simple stable hash of the distribution URL, used to namespace the cache directory
$md5 = [System.Security.Cryptography.MD5]::Create()
$hashBytes = $md5.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($distributionUrl))
$hash = -join ($hashBytes | ForEach-Object { $_.ToString("x2") })

$MAVEN_HOME = "$MAVEN_USER_HOME\wrapper\dists\$distributionUrlNameMain\$hash"
$MVN_CMD = "$MAVEN_HOME\bin\mvn.cmd"

if (Test-Path -Path $MAVEN_HOME -PathType Container) {
  Write-Output "MVN_CMD=$MVN_CMD"
  exit 0
}

if ($distributionUrl -notmatch '-bin\.zip$') {
  Write-Output "ERROR_MESSAGE=distributionUrl is not valid, must end with -bin.zip, but found '$distributionUrl'"
  exit 1
}

if ($env:MVNW_REPOURL) {
  $distributionUrl = "$($env:MVNW_REPOURL)/org/apache/maven/$distributionUrlName"
}

$TMP_ZIP = [System.IO.Path]::GetTempFileName() + ".zip"

try {
  $webClient = New-Object System.Net.WebClient
  if ($env:MVNW_USERNAME -and $env:MVNW_PASSWORD) {
    $webClient.Credentials = New-Object System.Net.NetworkCredential($env:MVNW_USERNAME, $env:MVNW_PASSWORD)
  }
  $webClient.DownloadFile($distributionUrl, $TMP_ZIP)
}
catch {
  Write-Output "ERROR_MESSAGE=failed to download $distributionUrl : $_"
  exit 1
}

try {
  New-Item -ItemType Directory -Force -Path $MAVEN_HOME | Out-Null
  Expand-Archive -LiteralPath $TMP_ZIP -DestinationPath $MAVEN_HOME -Force
  # the zip contains a single top-level folder (e.g. apache-maven-3.9.6); flatten it
  $inner = Get-ChildItem -Path $MAVEN_HOME | Select-Object -First 1
  if ($inner -and $inner.PSIsContainer) {
    Get-ChildItem -Path $inner.FullName | Move-Item -Destination $MAVEN_HOME -Force
    Remove-Item -Path $inner.FullName -Recurse -Force
  }
}
catch {
  Remove-Item -Path $MAVEN_HOME -Recurse -Force -ErrorAction SilentlyContinue
  Write-Output "ERROR_MESSAGE=failed to install distribution $distributionUrl : $_"
  exit 1
}
finally {
  Remove-Item -Path $TMP_ZIP -Force -ErrorAction SilentlyContinue
}

Write-Output "MVN_CMD=$MVN_CMD"
exit 0
