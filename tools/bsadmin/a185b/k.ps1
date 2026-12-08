param([string]$op,[string]$f)
$p = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) $f
$o = [IO.File]::ReadAllText($p)
if ($op -eq 'set') { Set-Clipboard -Value $o; $c = Get-Clipboard -Raw; 'SET ' + $f + ' ' + $c.Length; exit 0 }
$c = Get-Clipboard -Raw
if ($null -eq $c) { 'PRAZDNA SCHRANKA'; exit 1 }
$n = $c -replace "`r`n", "`n"
$m = ($n.TrimEnd() -eq ($o -replace "`r`n", "`n").TrimEnd())
'CMP ' + $f + ' schranka ' + $n.Length + ' soubor ' + $o.Length + ' SHODA ' + $m
