# p126b.ps1 - bal. 2026-11-30-126b: +1 veta s odkazem na a14 (kotva "tachografy" / "typy tachografu") v a147, a149, c5711, c5720 (jen CZ)
# Pouziti (cmd): powershell -ExecutionPolicy Bypass -File p126b.ps1 <a147|a149|c5711|c5720> vstup.html
# vstup = aktualni obsah 1. popisu (clanek) / popisu kategorie z BSADMIN (Zobrazit -> Zdrojovy kod, Ctrl+A, Ctrl+C, pak "b sa").
# Bez sha vstupu (editor = zdroj pravdy). Straz: EXPERTMODE r. 1 + kotva presne 1x + odkaz na a14 jeste neni (jinak STOP exit 2) + bilance tagu + odkazu +1 + delka.
# Vystup: <stranka>-CZ-v2026-11-30-odkaz-a14.html (UTF-8 bez BOM, LF).
param([string]$v = "", [string]$in = "vstup.html")
$ErrorActionPreference = "Stop"
$utf8 = New-Object System.Text.UTF8Encoding($false)
$O = [StringComparison]::Ordinal
function Sha([string]$s) { $b = $utf8.GetBytes($s); $h = [System.Security.Cryptography.SHA256]::Create().ComputeHash($b); return (($h | ForEach-Object { $_.ToString("x2") }) -join "") }
function B64([string]$s) { return $utf8.GetString([Convert]::FromBase64String($s)) }
function Cnt([string]$t, [string]$re) { return ([regex]::Matches($t, $re)).Count }
switch ($v) {
  "a147" { $anc = B64 "YSA8c3Ryb25nPlN0b25lcmlkZ2UgU0U1MDAwPC9zdHJvbmc+Lg=="; $ins = B64 "IEpha8OpIDxhIGhyZWY9Imh0dHBzOi8vd3d3LnRydWNrbWFsbC5jei90YWNob2dyYWYtY28tdG8tamUtamFrLWZ1bmd1amUtYS1rZG8taG8tbXVzaS1taXQtYTE0LyI+dHlweSB0YWNob2dyYWbFrzwvYT4gZXhpc3R1asOtIGEgxI3DrW0gc2UgbGnFocOtIGplZG5vdGxpdsOpIGdlbmVyYWNlLCBzaHJudWplIG7DocWhIHDFmWVobGVkLg=="; $outName = "a147-CZ-v2026-11-30-odkaz-a14.html" }
  "a149" { $anc = B64 "aSBrZHnFviBixJtoZW0gdMO9ZG5lIHN0xZnDrWTDoSB2b3ppZGxhLg=="; $ins = B64 "IEphayBmdW5ndWrDrSBzYW1vdG7DqSA8YSBocmVmPSJodHRwczovL3d3dy50cnVja21hbGwuY3ovdGFjaG9ncmFmLWNvLXRvLWplLWphay1mdW5ndWplLWEta2RvLWhvLW11c2ktbWl0LWExNC8iPnRhY2hvZ3JhZnk8L2E+IGEga3RlcsOpIHR5cHkgc2UgdmUgdm96aWRsZWNoIHBvdcW+w612YWrDrSwgdnlzdsSbdGx1amUgc2Ftb3N0YXRuw70gxI1sw6FuZWsu"; $outName = "a149-CZ-v2026-11-30-odkaz-a14.html" }
  "c5711" { $anc = B64 "a3bFr2xpIGtvbnRyb2xlIGRvYiDFmcOtemVuw60sIHDFmWVzdMOhdmVrIGEgb2Rwb8SNaW5rdS4="; $ins = B64 "IFBva3VkIHRlcHJ2ZSB6YcSNw61uw6F0ZSwgcMWZZcSNdMSbdGUgc2kgbmVqZMWZw612LCBqYWsgZnVuZ3Vqw60gPGEgaHJlZj0iaHR0cHM6Ly93d3cudHJ1Y2ttYWxsLmN6L3RhY2hvZ3JhZi1jby10by1qZS1qYWstZnVuZ3VqZS1hLWtkby1oby1tdXNpLW1pdC1hMTQvIj50YWNob2dyYWZ5PC9hPiBhIGpha8OpIHR5cHkgZXhpc3R1asOtLg=="; $outName = "c5711-CZ-v2026-11-30-odkaz-a14.html" }
  "c5720" { $anc = B64 "dGFrxb5lIHZpZMOtdGUgcMWZZXNuxJsgdG8gc2Ftw6ksIGNvIHV2aWTDrSBrb250cm9sYS4="; $ins = B64 "IFByb2dyYW0gdnlob2Rub2N1amUgZGF0YSB6IGRpZ2l0w6FsbsOtY2ggdGFjaG9ncmFmxa8gdsSNZXRuxJsgc21hcnQgRzJWMSBhIEcyVjI7IHrDoWtsYWRuw60gPGEgaHJlZj0iaHR0cHM6Ly93d3cudHJ1Y2ttYWxsLmN6L3RhY2hvZ3JhZi1jby10by1qZS1qYWstZnVuZ3VqZS1hLWtkby1oby1tdXNpLW1pdC1hMTQvIj50eXB5IHRhY2hvZ3JhZsWvPC9hPiBzaHJudWplIG7DocWhIHDFmWVobGVkLg=="; $outName = "c5720-CZ-v2026-11-30-odkaz-a14.html" }
  default { Write-Host "CHYBA: varianta a147|a149|c5711|c5720"; exit 1 }
}
$t = [System.IO.File]::ReadAllText((Resolve-Path $in), $utf8)
if ($t.Length -gt 0 -and $t[0] -eq [char]0xFEFF) { $t = $t.Substring(1) }
$t = $t.Replace("`r`n", "`n").TrimEnd()
$first = "<!--EXPERTMODE-->`n"
if (-not $t.StartsWith($first, $O)) { Write-Host "CHYBA: radek 1 neni EXPERTMODE"; exit 1 }
if ($t.IndexOf("-a14/", $O) -ge 0) { Write-Host "STOP: odkaz na a14 uz v obsahu je (nasazeno drive?) - nic nevytvoreno"; exit 2 }
$i = $t.IndexOf($anc, $O)
if ($i -lt 0 -or $t.IndexOf($anc, $i + 1, $O) -ge 0) { Write-Host "CHYBA: kotva neni presne 1x"; exit 1 }
$comment = "<!-- 30.11.2026 (bal. 2026-11-30-126b): +odkaz na a14 (kotva tachografy). Jinak beze zmeny. -->`n"
$r = $first + $comment + $t.Substring($first.Length)
$j = $r.IndexOf($anc, $O) + $anc.Length
$r = $r.Substring(0, $j) + $ins + $r.Substring($j)
$add = $comment.Length + $ins.Length
foreach ($tag in "div", "section", "p", "ul", "li", "span", "script", "style", "strong") {
  $d0 = (Cnt $t "<$tag[\s>]") - (Cnt $t "</$tag>"); $d1 = (Cnt $r "<$tag[\s>]") - (Cnt $r "</$tag>")
  if ($d0 -ne $d1) { Write-Host "CHYBA: bilance <$tag> se zmenila"; exit 1 }
}
if (((Cnt $r "<a[\s>]") - (Cnt $t "<a[\s>]")) -ne 1 -or ((Cnt $r "</a>") - (Cnt $t "</a>")) -ne 1) { Write-Host "CHYBA: pocet odkazu"; exit 1 }
if ($r.Length - $t.Length -ne $add) { Write-Host "CHYBA: delka"; exit 1 }
[System.IO.File]::WriteAllText((Join-Path (Get-Location) $outName), $r, $utf8)
Write-Host ("OK " + $outName + " sha " + (Sha $r) + " (+" + ($r.Length - $t.Length) + " zn., odkazu 1)")
