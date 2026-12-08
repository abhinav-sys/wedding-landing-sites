# Download a portable Node.js 22 (win-x64) into .tools/node22 and print its bin path.
# Usage: . .\scripts\fetch-node22.ps1   # dotsource to prepend PATH
#    or: powershell -File scripts\fetch-node22.ps1

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$ToolsDir = Join-Path $Root ".tools"
$NodeHome = Join-Path $ToolsDir "node22"
$NodeExe = Join-Path $NodeHome "node.exe"

function Get-Node22Version {
  if (Test-Path $NodeExe) {
    $v = & $NodeExe -v 2>$null
    if ($v -match '^v22\.') { return $v }
  }
  return $null
}

$existing = Get-Node22Version
if (-not $existing) {
  New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null
  $Index = Invoke-RestMethod -Uri "https://nodejs.org/dist/index.json"
  $Release = $Index | Where-Object { $_.version -match '^v22\.' } | Select-Object -First 1
  if (-not $Release) { throw "Could not find a Node.js 22 release on nodejs.org" }
  $Ver = $Release.version
  $ZipName = "node-$Ver-win-x64.zip"
  $Url = "https://nodejs.org/dist/$Ver/$ZipName"
  $ZipPath = Join-Path $ToolsDir $ZipName
  Write-Host "Downloading $Url ..."
  Invoke-WebRequest -Uri $Url -OutFile $ZipPath
  $ExtractTmp = Join-Path $ToolsDir "node22-extract"
  if (Test-Path $ExtractTmp) { Remove-Item -Recurse -Force $ExtractTmp }
  if (Test-Path $NodeHome) { Remove-Item -Recurse -Force $NodeHome }
  Expand-Archive -Path $ZipPath -DestinationPath $ExtractTmp
  $Inner = Get-ChildItem $ExtractTmp -Directory | Select-Object -First 1
  Move-Item $Inner.FullName $NodeHome
  Remove-Item -Recurse -Force $ExtractTmp
  Remove-Item -Force $ZipPath
  $existing = Get-Node22Version
  if (-not $existing) { throw "Node 22 install failed at $NodeHome" }
  Write-Host "Installed $existing at $NodeHome"
} else {
  Write-Host "Using cached $existing at $NodeHome"
}

$env:PATH = "$NodeHome;$env:PATH"
Write-Host "PATH prepended with $NodeHome"
Write-Host "node: $(node -v)"
Write-Host "npm:  $(npm -v)"

# If not dotsourced, still ensure this process used Node 22 (caller should dotsource for persistence).
if ($MyInvocation.InvocationName -ne '.') {
  Write-Host "Tip: dotsource to keep PATH in your shell: . .\scripts\fetch-node22.ps1"
}
