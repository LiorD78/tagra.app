# p123.ps1 - bal. 2026-11-30-123: dalkove stahovani dat z tachografu (a143 CZ/SK fraze, DB II S p230206 CZ/SK kotva + slug DBR) + SK a14 kotva "tachografova karta" -> a149
# Pouziti: powershell -ExecutionPolicy Bypass -File p123.ps1 <a143cz|a143sk|p230206cz|p230206sk|a14sk> vstup.html
# vstup = aktualni obsah 1. popisu z BSADMIN (Zdrojovy kod, Ctrl+A, Ctrl+C -> ulozit jako vstup.html, UTF-8).
# Straz: EXPERTMODE r.1, kazda kotva presne N x, novy text jeste neni (jinak STOP exit 2), bilance tagu beze zmeny, pocet odkazu beze zmeny, delka sedi.
param([string]$v = "", [string]$in = "vstup.html")
$ErrorActionPreference = "Stop"
$utf8 = New-Object System.Text.UTF8Encoding($false)
$O = [StringComparison]::Ordinal
function Sha([string]$s) { $b = $utf8.GetBytes($s); $h = [System.Security.Cryptography.SHA256]::Create().ComputeHash($b); return (($h | ForEach-Object { $_.ToString("x2") }) -join "") }
function B64([string]$s) { return $utf8.GetString([Convert]::FromBase64String($s)) }
function Cnt([string]$t, [string]$re) { return ([regex]::Matches($t, $re)).Count }
function Occ([string]$t, [string]$s) { $n = 0; $i = $t.IndexOf($s, $O); while ($i -ge 0) { $n++; $i = $t.IndexOf($s, $i + $s.Length, $O) }; return $n }
switch ($v) {
  "a143cz" { $tr = @(); $tr += ,@((B64 "Q08gSkUgRMOBTEtPVsOJIFNUQUhPVsOBTsONIERBVCBaIFRBQ0hPR1JBRsWu"), (B64 "Q08gSkUgRMOBTEtPVsOJIFNUQUhPVsOBTsONIERBVCBaIFRBQ0hPR1JBRlU="), 1); $tr += ,@((B64 "PHA+RMOhbGtvdsOpIHN0YWhvdsOhbsOtIHpuYW1lbsOhLCDFvmUgZGF0YSB6IHRhY2hvZ3JhZsWv"), (B64 "PHA+RMOhbGtvdsOpIHN0YWhvdsOhbsOtIGRhdCB6IHRhY2hvZ3JhZnUgKHRha8OpIHN0YWhvdsOhbsOtIHRhY2hvZ3JhZnUgbmEgZMOhbGt1IG5lYm8gdnpkw6FsZW7DqSBzdGFob3bDoW7DrSkgem5hbWVuw6EsIMW+ZSBkYXRhIHogdGFjaG9ncmFmxa8="), 1); $outName = "a143-CZ-v2026-11-30-bal123.html" }
  "a143sk" { $tr = @(); $tr += ,@((B64 "xIxPIEpFIERJQcS9S09Ww4kgU8WkQUhPVkFOSUUgRMOBVCBaIFRBQ0hPR1JBRk9W"), (B64 "xIxPIEpFIERJQcS9S09Ww4kgU8WkQUhPVkFOSUUgRMOBVCBaIFRBQ0hPR1JBRlU="), 1); $tr += ,@((B64 "PHA+RGlhxL5rb3bDqSBzxaVhaG92YW5pZSB6bmFtZW7DoSwgxb5lIGTDoXRhIHogdGFjaG9ncmFmb3Y="), (B64 "PHA+RGlhxL5rb3bDqSBzxaVhaG92YW5pZSBkw6F0IHogdGFjaG9ncmFmdSAodGllxb4gc8WlYWhvdmFuaWUgdGFjaG9ncmFmdSBuYSBkaWHEvmt1IGFsZWJvIHZ6ZGlhbGVuw6kgc8WlYWhvdmFuaWUpIHpuYW1lbsOhLCDFvmUgZMOhdGEgeiB0YWNob2dyYWZvdg=="), 1); $outName = "a143-SK-v2026-11-30-bal123.html" }
  "p230206cz" { $tr = @(); $tr += ,@((B64 "aHR0cHM6Ly93d3cudHJ1Y2ttYWxsLmN6L2RhbGtvdnktc3RhaG92YWNpLWtsaWMtcHJvLXRhY2hvZ3JhZnktZG93bmxvYWQtYm94LXJlbW90ZS1wMjgwOTIzLw=="), (B64 "aHR0cHM6Ly93d3cudHJ1Y2ttYWxsLmN6L2Rvd25sb2FkLWJveC1yZW1vdGUtZGFsa292eS1zdGFob3ZhY2kta2xpYy1wMjgwOTIzLw=="), 3); $tr += ,@((B64 "PlbDrWNlIG8gRG93bmxvYWQgQm94IDxzcGFu"), (B64 "PkTDoWxrb3bDqSBzdGFob3bDoW7DrSBkYXQgeiB0YWNob2dyYWZ1IOKAkyBEb3dubG9hZCBCb3ggPHNwYW4="), 1); $outName = "p230206-CZ-v2026-11-30-bal123.html" }
  "p230206sk" { $tr = @(); $tr += ,@((B64 "PlZpYWMgbyBEb3dubG9hZCBCb3ggPHNwYW4="), (B64 "PkRpYcS+a292w6kgc8WlYWhvdmFuaWUgZMOhdCB6IHRhY2hvZ3JhZnUg4oCTIERvd25sb2FkIEJveCA8c3Bhbg=="), 1); $outName = "p230206-SK-v2026-11-30-bal123.html" }
  "a14sk" { $tr = @(); $tr += ,@((B64 "Pm9zb2Juw6EsIHrDoXpuYW0gxI1pbm5vc3TDrSB2b2RpxI1hPC9hPg=="), (B64 "PnRhY2hvZ3JhZm92w6Ega2FydGEg4oCTIG9zb2Juw6EsIHrDoXpuYW0gxI1pbm5vc3TDrSB2b2RpxI1hPC9hPg=="), 1); $outName = "a14-SK-v2026-11-30-bal123.html" }
  default { Write-Host "CHYBA: varianta a143cz|a143sk|p230206cz|p230206sk|a14sk"; exit 1 }
}
$t = [System.IO.File]::ReadAllText((Resolve-Path $in), $utf8)
if ($t.Length -gt 0 -and $t[0] -eq [char]0xFEFF) { $t = $t.Substring(1) }
$t = $t.Replace("`r`n", "`n").TrimEnd()
$first = "<!--EXPERTMODE-->`n"
if (-not $t.StartsWith($first, $O)) { Write-Host "CHYBA: radek 1 neni EXPERTMODE"; exit 1 }
foreach ($p in $tr) {
  if ($p[1].IndexOf($p[0], $O) -lt 0 -and (Occ $t $p[1]) -gt 0) { Write-Host ("STOP: novy text uz v obsahu je (nasazeno drive?) - nic nevytvoreno"); exit 2 }
  $n = Occ $t $p[0]; if ($n -ne $p[2]) { Write-Host ("CHYBA: kotva nalezena " + $n + "x, cekano " + $p[2] + "x: " + $p[0].Substring(0, [Math]::Min(60, $p[0].Length))); exit 1 }
}
$comment = "<!-- 30.11.2026 (bal. 2026-11-30-123): dalkove stahovani dat z tachografu / tachografova karta - kotvy a fraze. Jinak beze zmeny. -->`n"
$r = $t.Substring($first.Length)
$add = $comment.Length
foreach ($p in $tr) { $r = $r.Replace($p[0], $p[1]); $add += ($p[1].Length - $p[0].Length) * $p[2] }
$r = $first + $comment + $r
foreach ($tag in "div", "section", "p", "ul", "li", "span", "a", "h2", "script", "style", "details", "table") {
  $d0 = (Cnt $t "<$tag[\s>]") - (Cnt $t "</$tag>"); $d1 = (Cnt $r "<$tag[\s>]") - (Cnt $r "</$tag>")
  if ($d0 -ne $d1) { Write-Host "CHYBA: bilance <$tag> se zmenila"; exit 1 }
}
if ((Cnt $r "<a[\s>]") -ne (Cnt $t "<a[\s>]")) { Write-Host "CHYBA: pocet odkazu"; exit 1 }
if ($r.Length - $t.Length -ne $add) { Write-Host "CHYBA: delka"; exit 1 }
[System.IO.File]::WriteAllText((Join-Path (Get-Location) $outName), $r, $utf8)
Write-Host ("OK " + $outName + " sha " + (Sha $r) + " (" + ($r.Length - $t.Length) + " zn.)")
