# p122c.ps1 - bal. 2026-11-30-122c: a136 + a18 (CZ/SK) +1 veta s odkazem na a14 (Tachograf: co to je...); a136 SK navic odkaz na tdt.sk vynimky (122d)
# Pouziti (cmd): powershell -ExecutionPolicy Bypass -File p122c.ps1 <a136cz|a136sk|a18cz|a18sk> vstup.html   (nebo: b p122 <varianta>)
# vstup = aktualni obsah 1. popisu clanku z BSADMIN (Zobrazit -> Zdrojovy kod, Ctrl+A, Ctrl+C, pak "b sa").
# Bez sha vstupu (zdroj na Drive je starsi nez zivy web): straz = kazda kotva presne 1x + EXPERTMODE + bilance tagu + vkladane odkazy jeste nejsou.
# Vystup: <clanek>-<JAZYK>-v2026-11-30-odkaz-a14.html (UTF-8 bez BOM, LF).
param([string]$v = "", [string]$in = "vstup.html")
$ErrorActionPreference = "Stop"
$utf8 = New-Object System.Text.UTF8Encoding($false)
$O = [StringComparison]::Ordinal
function Sha([string]$s) { $b = $utf8.GetBytes($s); $h = [System.Security.Cryptography.SHA256]::Create().ComputeHash($b); return (($h | ForEach-Object { $_.ToString("x2") }) -join "") }
function B64([string]$s) { return $utf8.GetString([Convert]::FromBase64String($s)) }
function Cnt([string]$t, [string]$re) { return ([regex]::Matches($t, $re)).Count }
switch ($v) {
  "a136cz" { $pairs = @(); $pairs += ,@((B64 "bmVuw60gaGxhdm7DrW0gcG92b2zDoW7DrW0gxZlpZGnEjWUu"), (B64 "IENvIGplIHRhY2hvZ3JhZiwgbmEgamFrw6ltIHByaW5jaXB1IGZ1bmd1amUgYSBqYWvDqSB0eXB5IGV4aXN0dWrDrSwgdnlzdsSbdGx1amUgxI1sw6FuZWsgPGEgaHJlZj0iaHR0cHM6Ly93d3cudHJ1Y2ttYWxsLmN6L3RhY2hvZ3JhZi1jby10by1qZS1qYWstZnVuZ3VqZS1hLWtkby1oby1tdXNpLW1pdC1hMTQvIj5UYWNob2dyYWY6IGNvIHRvIGplLCBqYWsgZnVuZ3VqZSBhIGtkbyBobyBtdXPDrSBtw610PC9hPi4=")); $outName = "a136-CZ-v2026-11-30-odkaz-a14.html" }
  "a136sk" { $pairs = @(); $pairs += ,@((B64 "bmllIGplIGhsYXZuw71tIHBvdm9sYW7DrW0gdm9kacSNYS4="), (B64 "IMSMbyBqZSB0YWNob2dyYWYsIG5hIGFrb20gcHJpbmPDrXBlIGZ1bmd1amUgYSBha8OpIHR5cHkgZXhpc3R1asO6LCB2eXN2ZXTEvnVqZSDEjWzDoW5vayA8YSBocmVmPSJodHRwczovL3d3dy50cnVja21hbGwuc2svdGFjaG9ncmFmLWNvLXRvLWplLWFrby1mdW5ndWplLWEta3RvLWhvLW11c2ktbWF0LWExNC8iPlRhY2hvZ3JhZjogxI1vIHRvIGplLCBha28gZnVuZ3VqZSBhIGt0byBobyBtdXPDrSBtYcWlPC9hPi4=")); $pairs += ,@((B64 "Q0VMRVglM0EwMjAwNlIwNTYxLTIwMjQwNTIyIj5FVVItTGV4PC9hPi4="), (B64 "IFByZWjEvmFkIHbFoWV0a8O9Y2ggdsO9bmltaWVrIGFqIHBvc3R1cCwgYWtvIGljaCBwcmkga29udHJvbGUgcHJldWvDoXphxaUsIG7DoWpkZXRlIHYgxI1sw6Fua3UgPGEgaHJlZj0iaHR0cHM6Ly93d3cudGR0LnNrL2Jsb2cva2VkeS1uaWUtamUtcG90cmVibnktdGFjaG9ncmFmIj5LZWR5IG5pZSBqZSBwb3RyZWJuw70gdGFjaG9ncmFmIGEgYWtvIHByZXVrw6F6YcWlIHbDvW5pbWt1PC9hPiBuYSB3ZWJlIHbDvXJvYmN1IHByb2dyYW11IFRBR1JBLg==")); $outName = "a136-SK-v2026-11-30-odkaz-a14.html" }
  "a18cz" { $pairs = @(); $pairs += ,@((B64 "bcOtc3RvIHBhcMOtcm92w71jaCB6w6F6bmFtb3bDvWNoIGRpc2vFry4="), (B64 "IFrDoWtsYWRuw60gcMWZZWhsZWQgbyB0b20sIGphayB0YWNob2dyYWYgZnVuZ3VqZSBhIGtkbyBobyBtdXPDrSBtw610LCBuYWpkZXRlIHYgxI1sw6Fua3UgPGEgaHJlZj0iaHR0cHM6Ly93d3cudHJ1Y2ttYWxsLmN6L3RhY2hvZ3JhZi1jby10by1qZS1qYWstZnVuZ3VqZS1hLWtkby1oby1tdXNpLW1pdC1hMTQvIj5UYWNob2dyYWY6IGNvIHRvIGplLCBqYWsgZnVuZ3VqZSBhIGtkbyBobyBtdXPDrSBtw610PC9hPi4=")); $outName = "a18-CZ-v2026-11-30-odkaz-a14.html" }
  "a18sk" { $pairs = @(); $pairs += ,@((B64 "bmFtaWVzdG8gcGFwaWVyb3bDvWNoIHrDoXpuYW1vdsO9Y2ggZGlza292Lg=="), (B64 "IFrDoWtsYWRuw70gcHJlaMS+YWQgbyB0b20sIGFrbyB0YWNob2dyYWYgZnVuZ3VqZSBhIGt0byBobyBtdXPDrSBtYcWlLCBuw6FqZGV0ZSB2IMSNbMOhbmt1IDxhIGhyZWY9Imh0dHBzOi8vd3d3LnRydWNrbWFsbC5zay90YWNob2dyYWYtY28tdG8tamUtYWtvLWZ1bmd1amUtYS1rdG8taG8tbXVzaS1tYXQtYTE0LyI+VGFjaG9ncmFmOiDEjW8gdG8gamUsIGFrbyBmdW5ndWplIGEga3RvIGhvIG11c8OtIG1hxaU8L2E+Lg==")); $outName = "a18-SK-v2026-11-30-odkaz-a14.html" }
  default { Write-Host "CHYBA: varianta a136cz|a136sk|a18cz|a18sk"; exit 1 }
}
$t = [System.IO.File]::ReadAllText((Resolve-Path $in), $utf8)
if ($t.Length -gt 0 -and $t[0] -eq [char]0xFEFF) { $t = $t.Substring(1) }
$t = $t.Replace("`r`n", "`n").TrimEnd()
$first = "<!--EXPERTMODE-->`n"
if (-not $t.StartsWith($first, $O)) { Write-Host "CHYBA: radek 1 neni EXPERTMODE"; exit 1 }
foreach ($p in $pairs) {
  $href = [regex]::Match($p[1], 'href="([^"]+)"').Groups[1].Value
  if ($t.IndexOf($href, $O) -ge 0) { Write-Host ("STOP: odkaz " + $href + " uz v obsahu je (nasazeno drive?) - nic nevytvoreno"); exit 2 }
  $i = $t.IndexOf($p[0], $O)
  if ($i -lt 0 -or $t.IndexOf($p[0], $i + 1, $O) -ge 0) { Write-Host "CHYBA: kotva neni presne 1x"; exit 1 }
}
$comment = "<!-- 30.11.2026 (bal. 2026-11-30-122c): +odkaz na a14 (Tachograf: co to je)" + $(if ($pairs.Count -gt 1) { " + tdt.sk vynimky" } else { "" }) + ". Jinak beze zmeny. -->`n"
$r = $first + $comment + $t.Substring($first.Length)
$add = $comment.Length
foreach ($p in $pairs) { $j = $r.IndexOf($p[0], $O) + $p[0].Length; $r = $r.Substring(0, $j) + $p[1] + $r.Substring($j); $add += $p[1].Length }
foreach ($tag in "div", "section", "p", "ul", "li", "span", "script", "style") {
  $d0 = (Cnt $t "<$tag[\s>]") - (Cnt $t "</$tag>"); $d1 = (Cnt $r "<$tag[\s>]") - (Cnt $r "</$tag>")
  if ($d0 -ne $d1) { Write-Host "CHYBA: bilance <$tag> se zmenila"; exit 1 }
}
if (((Cnt $r "<a[\s>]") - (Cnt $t "<a[\s>]")) -ne $pairs.Count -or ((Cnt $r "</a>") - (Cnt $t "</a>")) -ne $pairs.Count) { Write-Host "CHYBA: pocet odkazu"; exit 1 }
if ($r.Length - $t.Length -ne $add) { Write-Host "CHYBA: delka"; exit 1 }
[System.IO.File]::WriteAllText((Join-Path (Get-Location) $outName), $r, $utf8)
Write-Host ("OK " + $outName + " sha " + (Sha $r) + " (+" + ($r.Length - $t.Length) + " zn., odkazu " + $pairs.Count + ")")
