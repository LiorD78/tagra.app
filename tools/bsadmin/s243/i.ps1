# s243 - zip s obrazky rozsireni licence -> sdilena slozka BSSHOP, kontrola sha256, vysledek do schranky
try {
$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'
$d='\\tdt0003\BSSHOP\Obrazky\TAGRA\s243-rozsireni-licence'
$z=Join-Path $env:TEMP 's243.zip'; $u=Join-Path $env:TEMP 's243u'
iwr 'https://tagra.app/tools/bsadmin/s243/s243-rozsireni-licence.zip' -OutFile $z -UseBasicParsing
Expand-Archive $z $u -Force
$n=0
foreach($l in gc (gci $u -Recurse -Filter sha256.txt)[0].FullName){ $p=$l.Trim() -split '\s+\*?',2; if($p.Count -lt 2){continue}
 $f=(gci $u -Recurse -Filter (Split-Path $p[1] -Leaf))[0].FullName
 if((Get-FileHash $f).Hash.ToLower() -ne $p[0]){ throw ('sha ' + $p[1]) }
 if(-not (Test-Path $d)){ md $d | Out-Null }
 Copy-Item $f $d -Force; $n++ }
if($n -ne 10){ throw ('pocet ' + $n) }
Set-Clipboard 'SELECT ID FROM SKz WHERE ID IN (185414,212563,212564,212565,212567,212568,212569,212571,185424,185426)'
} catch { Set-Clipboard ('CHYBA s243: ' + $_) }
