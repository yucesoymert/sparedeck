<#
.SYNOPSIS
  Removes SpareDeck from this computer (and optionally from the phone).
.EXAMPLE
  .\scripts\uninstall.ps1               # remove the agent, keep settings
  .\scripts\uninstall.ps1 -Purge -Apk   # also delete settings and remove the phone app
#>
param([switch]$Purge, [switch]$Apk)

Get-Process SpareDeckAgent -ErrorAction SilentlyContinue | Stop-Process -Force
Remove-Item (Join-Path ([Environment]::GetFolderPath('Startup')) 'SpareDeck.lnk') -ErrorAction SilentlyContinue
Remove-Item (Join-Path ([Environment]::GetFolderPath('Programs')) 'SpareDeck.lnk') -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 500
Remove-Item (Join-Path $env:LOCALAPPDATA 'SpareDeck') -Recurse -Force -ErrorAction SilentlyContinue
Write-Host 'Agent removed.'

if ($Purge) {
    Remove-Item (Join-Path $env:APPDATA 'SpareDeck') -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host 'Settings removed.'
}
if ($Apk) {
    $adb = (Get-Command adb -ErrorAction SilentlyContinue).Source
    if ($adb) { & $adb uninstall io.github.yucesoymert.sparedeck } else { Write-Warning 'adb not found; remove the SpareDeck app on the phone manually.' }
}
