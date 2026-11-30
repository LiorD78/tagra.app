# p122c.ps1 - bal. 2026-11-30-122c: a136 + a18 (CZ/SK) +1 veta s odkazem na a14 (Tachograf: co to je...)
# Pouziti (cmd): powershell -ExecutionPolicy Bypass -File p122c.ps1 <a136cz|a136sk|a18cz|a18sk> vstup.html
# vstup = aktualni obsah 1. popisu clanku z BSADMIN (Zobrazit -> Zdrojovy kod, Ctrl+A, Ctrl+C, pak "b sa").
# Bez sha vstupu (zdroj na Drive je starsi nez zivy web): straz = kotva presne 1x + EXPERTMODE + bilance tagu + odkaz na a14 jeste neni.
# Vystup: <clanek>-<JAZYK>-v2026-11-30-odkaz-a14.html (UTF-8 bez BOM, LF).
param([string]$v = "", [string]$in = "vstup.html")
$ErrorActionPreference = "Stop"
$utf8 = New-Object System.Text.UTF8Encoding($false)
function Sha([string]$s) { $b = $utf8.GetBytes($s); $h = [System.Security.Cryptography.SHA256]::Create().ComputeHash($b); return (($h | ForEach-Object { $_.ToString("x2") }) -join "") }
function B64([string]$s) { return $utf8.GetString([Convert]::FromBase64String($s)) }
function Cnt([string]$t, [string]$re) { return ([regex]::Matches($t, $re)).Count }
switch ($v) {
  "a136cz" { $anchor = B64 "bmVuw60gaGxhdm7DrW0gcG92b2zDoW7DrW0gxZlpZGnEjWUu"; $ins = B64 "IENvIGplIHRhY2hvZ3JhZiwgbmEgamFrw6ltIHByaW5jaXB1IGZ1bmd1amUgYSBqYWvDqSB0eXB5IGV4aXN0dWrDrSwgdnlzdsSbdGx1amUgxI1sw6FuZWsgPGEgaHJlZj0iaHR0cHM6Ly93d3cudHJ1Y2ttYWxsLmN6L3RhY2hvZ3JhZi1jby10by1qZS1qYWstZnVuZ3VqZS1hLWtkby1oby1tdXNpLW1pdC1hMTQvIj5UYWNob2dyYWY6IGNvIHRvIGplLCBqYWsgZnVuZ3VqZSBhIGtkbyBobyBtdXPDrSBtw610PC9hPi4="; $outName = "a136-CZ-v2026-11-30-odkaz-a14.html" }
  "a136sk" { $anchor = B64 "bmllIGplIGhsYXZuw71tIHBvdm9sYW7DrW0gdm9kacSNYS4="; $ins = B64 "IMSMbyBqZSB0YWNob2dyYWYsIG5hIGFrb20gcHJpbmPDrXBlIGZ1bmd1amUgYSBha8OpIHR5cHkgZXhpc3R1asO6LCB2eXN2ZXTEvnVqZSDEjWzDoW5vayA8YSBocmVmPSJodHRwczovL3d3dy50cnVja21hbGwuc2svdGFjaG9ncmFmLWNvLXRvLWplLWFrby1mdW5ndWplLWEta3RvLWhvLW11c2ktbWF0LWExNC8iPlRhY2hvZ3JhZjogxI1vIHRvIGplLCBha28gZnVuZ3VqZSBhIGt0byBobyBtdXPDrSBtYcWlPC9hPi4="; $outName = "a136-SK-v2026-11-30-odkaz-a14.html" }
  "a18cz" { $anchor = B64 "bcOtc3RvIHBhcMOtcm92w71jaCB6w6F6bmFtb3bDvWNoIGRpc2vFry4="; $ins = B64 "IFrDoWtsYWRuw60gcMWZZWhsZWQgbyB0b20sIGphayB0YWNob2dyYWYgZnVuZ3VqZSBhIGtkbyBobyBtdXPDrSBtw610LCBuYWpkZXRlIHYgxI1sw6Fua3UgPGEgaHJlZj0iaHR0cHM6Ly93d3cudHJ1Y2ttYWxsLmN6L3RhY2hvZ3JhZi1jby10by1qZS1qYWstZnVuZ3VqZS1hLWtkby1oby1tdXNpLW1pdC1hMTQvIj5UYWNob2dyYWY6IGNvIHRvIGplLCBqYWsgZnVuZ3VqZSBhIGtkbyBobyBtdXPDrSBtw610PC9hPi4="; $outName = "a18-CZ-v2026-11-30-odkaz-a14.html" }
  "a18sk" { $anchor = B64 "bmFtaWVzdG8gcGFwaWVyb3bDvWNoIHrDoXpuYW1vdsO9Y2ggZGlza292Lg=="; $ins = B64 "IFrDoWtsYWRuw70gcHJlaMS+YWQgbyB0b20sIGFrbyB0YWNob2dyYWYgZnVuZ3VqZSBhIGt0byBobyBtdXPDrSBtYcWlLCBuw6FqZGV0ZSB2IMSNbMOhbmt1IDxhIGhyZWY9Imh0dHBzOi8vd3d3LnRydWNrbWFsbC5zay90YWNob2dyYWYtY28tdG8tamUtYWtvLWZ1bmd1amUtYS1rdG8taG8tbXVzaS1tYXQtYTE0LyI+VGFjaG9ncmFmOiDEjW8gdG8gamUsIGFrbyBmdW5ndWplIGEga3RvIGhvIG11c8OtIG1hxaU8L2E+Lg=="; $outName = "a18-SK-v2026-11-30-odkaz-a14.html" }
  default { Write-Host "CHYBA: varianta a136cz|a136sk|a18cz|a18sk"; exit 1 }
}
$t = [System.IO.File]::ReadAllText((Resolve-Path $in), $utf8)
if ($t.Length -gt 0 -and $t[0] -eq [char]0xFEFF) { $t = $t.Substring(1) }
$t = $t.Replace("`r`n", "`n").TrimEnd()
$first = "<!--EXPERTMODE-->`n"
if (-not $t.StartsWith($first, [StringComparison]::Ordinal)) { Write-Host "CHYBA: radek 1 neni EXPERTMODE"; exit 1 }
if ($t.Contains("-a14/")) { Write-Host "STOP: odkaz na a14 uz v obsahu je (nasazeno drive?) - nic nevytvoreno"; exit 2 }
$i = $t.IndexOf($anchor, [StringComparison]::Ordinal)
if ($i -lt 0 -or $t.IndexOf($anchor, $i + 1, [StringComparison]::Ordinal) -ge 0) { Write-Host "CHYBA: kotva neni presne 1x"; exit 1 }
$comment = "<!-- 30.11.2026 (bal. 2026-11-30-122c): +1 veta s odkazem na a14 (Tachograf: co to je). Jinak beze zmeny. -->`n"
$r = $first + $comment + $t.Substring($first.Length)
$j = $r.IndexOf($anchor, [StringComparison]::Ordinal) + $anchor.Length
$r = $r.Substring(0, $j) + $ins + $r.Substring($j)
foreach ($tag in "div", "section", "p", "ul", "li", "script", "style") {
  $d0 = (Cnt $t "<$tag[\s>]") - (Cnt $t "</$tag>"); $d1 = (Cnt $r "<$tag[\s>]") - (Cnt $r "</$tag>")
  if ($d0 -ne $d1) { Write-Host "CHYBA: bilance <$tag> se zmenila"; exit 1 }
}
if (((Cnt $r "<a[\s>]") - (Cnt $t "<a[\s>]")) -ne 1 -or ((Cnt $r "</a>") - (Cnt $t "</a>")) -ne 1) { Write-Host "CHYBA: pocet odkazu"; exit 1 }
if ($r.Length - $t.Length -ne $comment.Length + $ins.Length) { Write-Host "CHYBA: delka"; exit 1 }
[System.IO.File]::WriteAllText((Join-Path (Get-Location) $outName), $r, $utf8)
Write-Host ("OK " + $outName + " sha " + (Sha $r) + " (+" + ($r.Length - $t.Length) + " zn.)")
