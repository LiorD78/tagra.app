$d="$env:TEMP\7\oci\s206"; New-Item -ItemType Directory -Force $d | Out-Null
$b="https://tagra.app/tools/bsadmin/s206/"
(iwr ($b+"files.txt") -UseBasicParsing).Content -split "`n" | ? {$_.Trim()} | % { iwr ($b+$_.Trim()) -OutFile (Join-Path $d $_.Trim()) -UseBasicParsing }
Get-ChildItem $d | Select Name,Length | Format-Table | Out-String | Write-Host
Set-Clipboard $d
