# p126.ps1 - bal. 2026-11-30-126: a14 (CZ/SK) H2 "Druhy tachografu" -> "Tachografy: druhy, generace a vyrobci" + 1 veta o znackach (VDO, Stoneridge, Actia, EFAS) s odkazem na tdt.cz|tdt.sk/navody
# Pouziti (cmd): powershell -ExecutionPolicy Bypass -File p126.ps1 <a14cz|a14sk> vstup.html
# vstup = aktualni obsah 1. popisu clanku a14 z BSADMIN (Zobrazit -> Zdrojovy kod, Ctrl+A, Ctrl+C, pak "b sa").
# Bez sha vstupu (editor = zdroj pravdy). Straz: EXPERTMODE r. 1 + H2 presne 1x + kotva presne 1x + odkaz /navody jeste neni (jinak STOP exit 2) + bilance tagu + pocet h2 beze zmeny + odkazu +1 + delka.
# Vystup: a14-<JAZYK>-v2026-11-30-tachografy-h2.html (UTF-8 bez BOM, LF). Nadpis v e-shopu NEEDITOVAT (slug).
param([string]$v = "", [string]$in = "vstup.html")
$ErrorActionPreference = "Stop"
$utf8 = New-Object System.Text.UTF8Encoding($false)
$O = [StringComparison]::Ordinal
function Sha([string]$s) { $b = $utf8.GetBytes($s); $h = [System.Security.Cryptography.SHA256]::Create().ComputeHash($b); return (($h | ForEach-Object { $_.ToString("x2") }) -join "") }
function B64([string]$s) { return $utf8.GetString([Convert]::FromBase64String($s)) }
function Cnt([string]$t, [string]$re) { return ([regex]::Matches($t, $re)).Count }
switch ($v) {
  "a14cz" { $h2re = B64 "PGgyPkRydWh5XHMqPGJyXHMqLz8+XHMqdGFjaG9ncmFmxa88L2gyPg=="; $h2 = B64 "PGgyPlRhY2hvZ3JhZnk6IGRydWh5LDxicj5nZW5lcmFjZSBhIHbDvXJvYmNpPC9oMj4="; $anc = B64 "cG90xZllYnVqw60gcm92bm91IEcyVjIu"; $ins = B64 "IE5lasSNYXN0xJtqaSBzZSB2IG7DoWtsYWRuw61jaCB2b3ppZGxlY2ggYSBhdXRvYnVzZWNoIHNldGvDoXRlIHMgZGlnaXTDoWxuw61taSBhIHNtYXJ0IHRhY2hvZ3JhZnkgem5hxI1layBWRE8gYSBTdG9uZXJpZGdlLCBtw6luxJsgxI1hc3RvIHNlIHpuYcSNa2FtaSBBY3RpYSBhIEVGQVMuIE7DoXZvZHkgayB0YWNob2dyYWbFr20gVkRPIGEgU3RvbmVyaWRnZSBuYWpkZXRlIG5hIDxhIGhyZWY9Imh0dHBzOi8vd3d3LnRkdC5jei9uYXZvZHkiPnRkdC5jei9uYXZvZHk8L2E+Lg=="; $outName = "a14-CZ-v2026-11-30-tachografy-h2.html" }
  "a14sk" { $h2re = B64 "PGgyPkRydWh5XHMqPGJyXHMqLz8+XHMqdGFjaG9ncmFmb3Y8L2gyPg=="; $h2 = B64 "PGgyPlRhY2hvZ3JhZnk6IGRydWh5LDxicj5nZW5lcsOhY2llIGEgdsO9cm9iY292aWE8L2gyPg=="; $anc = B64 "cG90cmVidWrDuiBwcmlhbW8gRzJWMi4="; $ins = B64 "IE5hasSNYXN0ZWrFoWllIHNhIHYgbsOha2xhZG7DvWNoIHZvemlkbMOhY2ggYSBhdXRvYnVzb2NoIHN0cmV0bmV0ZSBzIGRpZ2l0w6FsbnltaSBhIHNtYXJ0IHRhY2hvZ3JhZm1pIHpuYcSNaWVrIFZETyBhIFN0b25lcmlkZ2UsIG1lbmVqIMSNYXN0byBzbyB6bmHEjWthbWkgQWN0aWEgYSBFRkFTLiBOw6F2b2R5IGsgdGFjaG9ncmFmb20gVkRPIGEgU3RvbmVyaWRnZSBuw6FqZGV0ZSBuYSA8YSBocmVmPSJodHRwczovL3d3dy50ZHQuc2svbmF2b2R5Ij50ZHQuc2svbmF2b2R5PC9hPi4="; $outName = "a14-SK-v2026-11-30-tachografy-h2.html" }
  default { Write-Host "CHYBA: varianta a14cz|a14sk"; exit 1 }
}
$t = [System.IO.File]::ReadAllText((Resolve-Path $in), $utf8)
if ($t.Length -gt 0 -and $t[0] -eq [char]0xFEFF) { $t = $t.Substring(1) }
$t = $t.Replace("`r`n", "`n").TrimEnd()
$first = "<!--EXPERTMODE-->`n"
if (-not $t.StartsWith($first, $O)) { Write-Host "CHYBA: radek 1 neni EXPERTMODE"; exit 1 }
$href = [regex]::Match($ins, 'href="([^"]+)"').Groups[1].Value
if ($t.IndexOf($href, $O) -ge 0) { Write-Host ("STOP: odkaz " + $href + " uz v obsahu je (nasazeno drive?) - nic nevytvoreno"); exit 2 }
$m = [regex]::Matches($t, $h2re)
if ($m.Count -ne 1) { Write-Host ("CHYBA: H2 Druhy tachografu nalezen " + $m.Count + "x (ma byt 1x)"); exit 1 }
$i = $t.IndexOf($anc, $O)
if ($i -lt 0 -or $t.IndexOf($anc, $i + 1, $O) -ge 0) { Write-Host "CHYBA: kotva G2V2 neni presne 1x"; exit 1 }
$comment = "<!-- 30.11.2026 (bal. 2026-11-30-126): H2 Tachografy: druhy... + veta o znackach s odkazem /navody. Jinak beze zmeny. -->`n"
$r = $first + $comment + $t.Substring($first.Length)
$r = [regex]::Replace($r, $h2re, [System.Text.RegularExpressions.MatchEvaluator] { param($x) $h2 })
$j = $r.IndexOf($anc, $O) + $anc.Length
$r = $r.Substring(0, $j) + $ins + $r.Substring($j)
$add = $comment.Length + ($h2.Length - $m[0].Value.Length) + $ins.Length
foreach ($tag in "div", "section", "p", "ul", "li", "span", "script", "style", "h2", "strong") {
  $d0 = (Cnt $t "<$tag[\s>]") - (Cnt $t "</$tag>"); $d1 = (Cnt $r "<$tag[\s>]") - (Cnt $r "</$tag>")
  if ($d0 -ne $d1) { Write-Host "CHYBA: bilance <$tag> se zmenila"; exit 1 }
}
if ((Cnt $r "<h2[\s>]") -ne (Cnt $t "<h2[\s>]")) { Write-Host "CHYBA: pocet h2"; exit 1 }
if (((Cnt $r "<a[\s>]") - (Cnt $t "<a[\s>]")) -ne 1 -or ((Cnt $r "</a>") - (Cnt $t "</a>")) -ne 1) { Write-Host "CHYBA: pocet odkazu"; exit 1 }
if ($r.Length - $t.Length -ne $add) { Write-Host "CHYBA: delka"; exit 1 }
[System.IO.File]::WriteAllText((Join-Path (Get-Location) $outName), $r, $utf8)
Write-Host ("OK " + $outName + " sha " + (Sha $r) + " (+" + ($r.Length - $t.Length) + " zn., odkazu 1)")
