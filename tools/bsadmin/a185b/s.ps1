param([string]$op,[string]$title,[string]$f)
Add-Type -AssemblyName System.Windows.Forms
$p = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) $f
$o = [IO.File]::ReadAllText($p)
$w = New-Object -ComObject WScript.Shell
function Norm($s){ if($null -eq $s){return ''}; return ($s -replace "`r`n","`n").TrimEnd() }
if ($op -eq 'paste') { Set-Clipboard -Value $o; Start-Sleep -Milliseconds 500 }
if (-not $w.AppActivate($title)) { 'STOP: okno nenalezeno: ' + $title; exit 1 }
Start-Sleep -Milliseconds 1200
if ($op -eq 'paste') {
  [System.Windows.Forms.SendKeys]::SendWait('^a'); Start-Sleep -Milliseconds 600
  [System.Windows.Forms.SendKeys]::SendWait('^v'); Start-Sleep -Seconds 4
}
Set-Clipboard -Value 'x'
[System.Windows.Forms.SendKeys]::SendWait('^a'); Start-Sleep -Milliseconds 600
[System.Windows.Forms.SendKeys]::SendWait('^c'); Start-Sleep -Seconds 2
[System.Windows.Forms.SendKeys]::SendWait('^{HOME}')
$c = Get-Clipboard -Raw
$n = Norm $c
$m = ($n -eq (Norm $o))
$op.ToUpper() + ' ' + $f + ' editor ' + $n.Length + ' soubor ' + (Norm $o).Length + ' SHODA ' + $m
