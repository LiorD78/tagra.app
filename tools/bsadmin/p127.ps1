# p127.ps1 - bal. 2026-11-30-127 (sortimentni synonyma): c5712 CZ/SK = veta VDO tachograf (DTCO) + odkaz a147 a tdt.cz|sk/navody, FAQ "papir do tachografu" (HTML + FAQPage JSON-LD), odkaz na c102506 na novy slug; c102506cz, c102619cz, c102619sk = jen stary slug c102506 -> novy (breadcrumb schema, JS canonical).
# Pouziti (cmd): powershell -ExecutionPolicy Bypass -File p127.ps1 <c5712cz|c5712sk|c102506cz|c102619cz|c102619sk> vstup.html
# vstup = aktualni 1. popis kategorie z Editoru kategorii (Zobrazit -> Zdrojovy kod, Ctrl+A, Ctrl+C, "b sa"). SEO zalozku NEUKLADAT (slug).
# Straze: EXPERTMODE r. 1 - stary slug >=1x a po nahrade 0x - novy slug jen tam, kde byl stary (+1 v FAQ u c5712) - c5712: kotva A presne 1x, "bez dutinky." v HTML i JSON-LD presne 1x, otazka jeste neni (jinak STOP exit 2) - JSON-LD FAQPage: pocet Question +1 - bilance tagu - odkazy +3 (c5712) / 0 - delka.
param([string]$v = "", [string]$in = "vstup.html")
$ErrorActionPreference = "Stop"
$utf8 = New-Object System.Text.UTF8Encoding($false)
$O = [StringComparison]::Ordinal
function Sha([string]$s) { $b = $utf8.GetBytes($s); $h = [System.Security.Cryptography.SHA256]::Create().ComputeHash($b); return (($h | ForEach-Object { $_.ToString("x2") }) -join "") }
function B64([string]$s) { return $utf8.GetString([Convert]::FromBase64String($s)) }
function Cnt([string]$t, [string]$re) { return ([regex]::Matches($t, $re)).Count }
function CntS([string]$t, [string]$s) { $n = 0; $i = 0; while (($i = $t.IndexOf($s, $i, $O)) -ge 0) { $n++; $i += $s.Length }; return $n }
switch ($v) {
  "c5712cz" { $old = "https://www.truckmall.cz/rolicky-do-tachografu-c102506/"; $new = "https://www.truckmall.cz/rolicky-a-papir-do-tachografu-57-mm-c102506/"; $outName = "c5712-CZ-v2026-11-30-127.html"; $full = $true; $ancA = B64 "cHJvdm96b3ZhbsO9Y2ggdig/OiZuYnNwO3zCoHwgKUVVLCB2xI1ldG7EmyBkcnVow6kgZ2VuZXJhY2UgRzJWMlwuPC9wPg=="; $insA = B64 "PHA+TmVqxI1hc3TEm2ppIHNlIHZlIHZvemlkbGVjaCBzZXRrw6F0ZSBzJm5ic3A7VkRPIHRhY2hvZ3JhZmVtIChEVENPKS4gQ28gem5hbWVuYWrDrSBqZWhvIHN5bWJvbHkgYSZuYnNwO2NoeWJvdsOpIGvDs2R5LCB2eXN2xJt0bHVqZSA8YSBocmVmPSJodHRwczovL3d3dy50cnVja21hbGwuY3ovc3ltYm9seS1uYS10YWNob2dyYWZ1LWEtY2h5Ym92ZS1rb2R5LXZkby1jby16bmFtZW5hamktYTE0Ny8iPm7DocWhIMSNbMOhbmVrPC9hPi4gT2ZpY2nDoWxuw60gbsOhdm9keSBrJm5ic3A7dGFjaG9ncmFmxa9tIFZETyBuYWpkZXRlIG5hIDxhIGhyZWY9Imh0dHBzOi8vd3d3LnRkdC5jei9uYXZvZHkiPnRkdC5jei9uYXZvZHk8L2E+LjwvcD4="; $insB = B64 "PGRldGFpbHM+PHN1bW1hcnk+SmUgcGFww61yIGRvIHRhY2hvZ3JhZnUgdG90w6nFviBjbyByb2xpxI1reT88L3N1bW1hcnk+PHA+QW5vLiBQYXDDrXJlbSBkbyB0YWNob2dyYWZ1IHNlIGLEm8W+bsSbIG15c2zDrSB0ZXJtb3BhcMOtcm92w6kgcm9sacSNa3kgNTcmbmJzcDttbSBwcm8gdGlzayB2w71waXPFryB6Jm5ic3A7ZGlnaXTDoWxuw61obyB0YWNob2dyYWZ1LiBDZWzDvSB2w71ixJtyIG5hamRldGUgdiZuYnNwO2thdGVnb3JpaSA8YSBocmVmPSJodHRwczovL3d3dy50cnVja21hbGwuY3ovcm9saWNreS1hLXBhcGlyLWRvLXRhY2hvZ3JhZnUtNTctbW0tYzEwMjUwNi8iPlJvbGnEjWt5IGEgcGFww61yIGRvIHRhY2hvZ3JhZnUgNTcmbmJzcDttbTwvYT4uPC9wPjwvZGV0YWlscz4="; $insL = B64 "LAogIHsKICAgIkB0eXBlIjogIlF1ZXN0aW9uIiwKICAgIm5hbWUiOiAiSmUgcGFww61yIGRvIHRhY2hvZ3JhZnUgdG90w6nFviBjbyByb2xpxI1reT8iLAogICAiYWNjZXB0ZWRBbnN3ZXIiOiB7CiAgICAiQHR5cGUiOiAiQW5zd2VyIiwKICAgICJ0ZXh0IjogIkFuby4gUGFww61yZW0gZG8gdGFjaG9ncmFmdSBzZSBixJvFvm7EmyBteXNsw60gdGVybW9wYXDDrXJvdsOpIHJvbGnEjWt5IDU3IG1tIHBybyB0aXNrIHbDvXBpc8WvIHogZGlnaXTDoWxuw61obyB0YWNob2dyYWZ1LiBDZWzDvSB2w71ixJtyIG5hamRldGUgdiBrYXRlZ29yaWkgUm9sacSNa3kgYSBwYXDDrXIgZG8gdGFjaG9ncmFmdSA1NyBtbS4iCiAgIH0KICB9"; $q = B64 "SmUgcGFww61yIGRvIHRhY2hvZ3JhZnUgdG90w6nFviBjbyByb2xpxI1reT8=" }
  "c5712sk" { $old = "https://www.truckmall.sk/rolky-do-tachografov-c102506/"; $new = "https://www.truckmall.sk/rolky-a-papier-do-tachografu-57-mm-c102506/"; $outName = "c5712-SK-v2026-11-30-127.html"; $full = $true; $ancA = B64 "cHJldsOhZHprb3ZhbsO9Y2ggdig/OiZuYnNwO3zCoHwgKUXDmiB2csOhdGFuZSBkcnVoZWogZ2VuZXLDoWNpZSBHMlYyXC48L3A+"; $insA = B64 "PHA+Vm8gdm96aWRsw6FjaCBzYSBuYWrEjWFzdGVqxaFpZSBzdHJldG5ldGUgcyZuYnNwO3RhY2hvZ3JhZm9tIFZETyAoRFRDTykuIMSMbyB6bmFtZW5hasO6IGplaG8gc3ltYm9seSBhJm5ic3A7Y2h5Ym92w6kga8OzZHksIHZ5c3ZldMS+dWplIDxhIGhyZWY9Imh0dHBzOi8vd3d3LnRydWNrbWFsbC5zay9zeW1ib2x5LW5hLXRhY2hvZ3JhZmUtYS1jaHlib3ZlLWtvZHktdmRvLWNvLXpuYW1lbmFqdS1hMTQ3LyI+bsOhxaEgxI1sw6Fub2s8L2E+LiBPZmljacOhbG5lIG7DoXZvZHkgayZuYnNwO3RhY2hvZ3JhZm9tIFZETyBuw6FqZGV0ZSBuYSA8YSBocmVmPSJodHRwczovL3d3dy50ZHQuc2svbmF2b2R5Ij50ZHQuc2svbmF2b2R5PC9hPi48L3A+"; $insB = B64 "PGRldGFpbHM+PHN1bW1hcnk+SmUgcGFwaWVyIGRvIHRhY2hvZ3JhZnUgdG8gaXN0w6kgYWtvIHJvbGt5Pzwvc3VtbWFyeT48cD7DgW5vLiBQYXBpZXJvbSBkbyB0YWNob2dyYWZ1IHNhIGJlxb5uZSBteXNsaWEgdGVybW9wYXBpZXJvdsOpIHJvbGt5IDU3Jm5ic3A7bW0gbmEgdGxhxI0gdsO9cGlzb3YgeiZuYnNwO2RpZ2l0w6FsbmVobyB0YWNob2dyYWZ1LiBDZWzDvSB2w71iZXIgbsOhamRldGUgdiZuYnNwO2thdGVnw7NyaWkgPGEgaHJlZj0iaHR0cHM6Ly93d3cudHJ1Y2ttYWxsLnNrL3JvbGt5LWEtcGFwaWVyLWRvLXRhY2hvZ3JhZnUtNTctbW0tYzEwMjUwNi8iPlJvbGt5IGEgcGFwaWVyIGRvIHRhY2hvZ3JhZnUgNTcmbmJzcDttbTwvYT4uPC9wPjwvZGV0YWlscz4="; $insL = B64 "LAogIHsKICAgIkB0eXBlIjogIlF1ZXN0aW9uIiwKICAgIm5hbWUiOiAiSmUgcGFwaWVyIGRvIHRhY2hvZ3JhZnUgdG8gaXN0w6kgYWtvIHJvbGt5PyIsCiAgICJhY2NlcHRlZEFuc3dlciI6IHsKICAgICJAdHlwZSI6ICJBbnN3ZXIiLAogICAgInRleHQiOiAiw4Fuby4gUGFwaWVyb20gZG8gdGFjaG9ncmFmdSBzYSBiZcW+bmUgbXlzbGlhIHRlcm1vcGFwaWVyb3bDqSByb2xreSA1NyBtbSBuYSB0bGHEjSB2w71waXNvdiB6IGRpZ2l0w6FsbmVobyB0YWNob2dyYWZ1LiBDZWzDvSB2w71iZXIgbsOhamRldGUgdiBrYXRlZ8OzcmlpIFJvbGt5IGEgcGFwaWVyIGRvIHRhY2hvZ3JhZnUgNTcgbW0uIgogICB9CiAgfQ=="; $q = B64 "SmUgcGFwaWVyIGRvIHRhY2hvZ3JhZnUgdG8gaXN0w6kgYWtvIHJvbGt5Pw==" }
  "c102506cz" { $old = "https://www.truckmall.cz/rolicky-do-tachografu-c102506/"; $new = "https://www.truckmall.cz/rolicky-a-papir-do-tachografu-57-mm-c102506/"; $outName = "c102506-CZ-v2026-11-30-127.html"; $full = $false }
  "c102619cz" { $old = "https://www.truckmall.cz/rolicky-do-tachografu-c102506/"; $new = "https://www.truckmall.cz/rolicky-a-papir-do-tachografu-57-mm-c102506/"; $outName = "c102619-CZ-v2026-11-30-127.html"; $full = $false }
  "c102619sk" { $old = "https://www.truckmall.sk/rolky-do-tachografov-c102506/"; $new = "https://www.truckmall.sk/rolky-a-papier-do-tachografu-57-mm-c102506/"; $outName = "c102619-SK-v2026-11-30-127.html"; $full = $false }
  default { Write-Host "CHYBA: varianta c5712cz|c5712sk|c102506cz|c102619cz|c102619sk"; exit 1 }
}
$t = [System.IO.File]::ReadAllText((Resolve-Path $in), $utf8)
if ($t.Length -gt 0 -and $t[0] -eq [char]0xFEFF) { $t = $t.Substring(1) }
$t = $t.Replace("`r`n", "`n").TrimEnd()
$first = "<!--EXPERTMODE-->`n"
if (-not $t.StartsWith($first, $O)) { Write-Host "CHYBA: radek 1 neni EXPERTMODE"; exit 1 }
if ($full -and $t.IndexOf($q, $O) -ge 0) { Write-Host "STOP: FAQ otazka uz v obsahu je (nasazeno drive?) - nic nevytvoreno"; exit 2 }
$nOld = CntS $t $old; $nNew0 = CntS $t $new
if ($nOld -lt 1) { if ($full) { Write-Host "CHYBA: stary slug c102506 v obsahu neni"; exit 1 } else { Write-Host "STOP: stary slug c102506 v obsahu neni (opraveno drive?) - nic nevytvoreno"; exit 2 } }
$comment = "<!-- 30.11.2026 (bal. 2026-11-30-127): odkaz c102506 na novy slug" + $(if ($full) { " + veta VDO tachograf + FAQ papir do tachografu" } else { "" }) + ". Jinak beze zmeny. -->`n"
$r = $first + $comment + $t.Substring($first.Length)
$r = $r.Replace($old, $new)
$add = $comment.Length + $nOld * ($new.Length - $old.Length)
if ($full) {
  $mA = [regex]::Matches($r, $ancA)
  if ($mA.Count -ne 1) { Write-Host ("CHYBA: kotva A (G2V2 v sekci Do kterych tachografu) nalezena " + $mA.Count + "x"); exit 1 }
  $j = $mA[0].Index + $mA[0].Length; $r = $r.Substring(0, $j) + $insA + $r.Substring($j)
  $mB = [regex]::Matches($r, 'bez dutinky\.</p>\s*</details>')
  if ($mB.Count -ne 1) { Write-Host ("CHYBA: konec FAQ HTML nalezen " + $mB.Count + "x"); exit 1 }
  $j = $mB[0].Index + $mB[0].Length; $r = $r.Substring(0, $j) + $insB + $r.Substring($j)
  $q0 = Cnt $r '"@type":\s*"Question"'
  $mL = [regex]::Matches($r, 'bez dutinky\."\s*\}\s*\}')
  if ($mL.Count -ne 1) { Write-Host ("CHYBA: konec FAQ JSON-LD nalezen " + $mL.Count + "x"); exit 1 }
  $j = $mL[0].Index + $mL[0].Length; $r = $r.Substring(0, $j) + $insL + $r.Substring($j)
  if ((Cnt $r '"@type":\s*"Question"') -ne $q0 + 1) { Write-Host "CHYBA: pocet Question"; exit 1 }
  $add += $insA.Length + $insB.Length + $insL.Length
}
if ((CntS $r $old) -ne 0) { Write-Host "CHYBA: stary slug zustal"; exit 1 }
$expNew = $nNew0 + $nOld + $(if ($full) { 1 } else { 0 })
if ((CntS $r $new) -ne $expNew) { Write-Host "CHYBA: pocet noveho slugu"; exit 1 }
foreach ($tag in "div", "section", "p", "ul", "li", "span", "script", "style", "h2", "h3", "details", "summary", "nav", "strong") {
  $d0 = (Cnt $t "<$tag[\s>]") - (Cnt $t "</$tag>"); $d1 = (Cnt $r "<$tag[\s>]") - (Cnt $r "</$tag>")
  if ($d0 -ne $d1) { Write-Host "CHYBA: bilance <$tag> se zmenila"; exit 1 }
}
$na = $(if ($full) { 3 } else { 0 })
if (((Cnt $r "<a[\s>]") - (Cnt $t "<a[\s>]")) -ne $na -or ((Cnt $r "</a>") - (Cnt $t "</a>")) -ne $na) { Write-Host "CHYBA: pocet odkazu"; exit 1 }
if ($r.Length - $t.Length -ne $add) { Write-Host "CHYBA: delka"; exit 1 }
[System.IO.File]::WriteAllText((Join-Path (Get-Location) $outName), $r, $utf8)
Write-Host ("OK " + $outName + " sha " + (Sha $r) + " (+" + ($r.Length - $t.Length) + " zn., slug " + $nOld + "x, odkazu +" + $na + ")")
