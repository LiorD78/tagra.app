# p123a.ps1 - bal. 123a: konec akce INSTALACE50 (30. 11. 2026) - odebrat sekci "Akce/Akcia do 30. 11. 2026" z novinky a153 CZ/SK
# Pouziti: v editoru 1. popisu a153 (Zobrazit -> Zdrojovy kod) Ctrl+A, Ctrl+C, pak:
#   powershell -ExecutionPolicy Bypass -File p123a.ps1 cz     (nebo sk)
# Vystup: OUT OK + vysledek ve schrance (a out-123a-<jazyk>.txt). Jinak STOP a schranka zustava beze zmeny.
param([string]$lang)
$ErrorActionPreference='Stop'
function Hx($s){$h=[Security.Cryptography.SHA256]::Create();(($h.ComputeHash([Text.Encoding]::UTF8.GetBytes($s))|ForEach-Object{$_.ToString('x2')}) -join '')}
function C($t,$p){([regex]::Matches($t,[regex]::Escape($p))).Count}
if($lang -ne 'cz' -and $lang -ne 'sk'){'STOP: jazyk cz nebo sk';exit 1}
$utf8=New-Object Text.UTF8Encoding($false)
$in=Get-Clipboard -Raw
if(-not $in){'STOP: schranka je prazdna';exit 1}
'IN  delka '+$in.Length+' sha '+(Hx $in).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('zaloha-123a-'+$lang+'.txt')),$in,$utf8)
if(-not $in.TrimStart().StartsWith('<!--EXPERTMODE-->')){'STOP: vstup nezacina <!--EXPERTMODE--> (vybrat cely zdrojovy kod)';exit 1}
if($lang -eq 'cz'){$lbl='Akce do 30. 11. 2026'}else{$lbl='Akcia do 30. 11. 2026'}
$re='(?s)[ \t]*<section class="tmx-band tmx-band--gray" aria-label="'+[regex]::Escape($lbl)+'">.*?</section>[ \t]*(\r?\n)?'
$m=[regex]::Matches($in,$re)
if($m.Count -ne 1){'STOP: sekce akce nalezena '+$m.Count+'x (ocekavano 1x)';exit 1}
$blk=$m[0].Value
if((C $blk 'data-copy="INSTALACE50"') -ne 1){'STOP: v sekci neni kod INSTALACE50 - jina verze, nic nevkladat';exit 1}
if((C $blk '<section') -ne 1){'STOP: v sekci je vnorena section';exit 1}
if((C $blk '<div') -ne (C $blk '</div')){'STOP: bilance div v sekci nesedi';exit 1}
$out=$in.Remove($m[0].Index,$m[0].Length)
if((C $out 'data-copy="INSTALACE50"') -ne 0){'STOP: kod INSTALACE50 ve vysledku zustava';exit 1}
foreach($t in 'div','section','a','p','span','script','style'){
  $d1=(C $in ('<'+$t+'>'))+(C $in ('<'+$t+' '))-(C $in ('</'+$t+'>'))
  $d2=(C $out ('<'+$t+'>'))+(C $out ('<'+$t+' '))-(C $out ('</'+$t+'>'))
  if($d1 -ne $d2){'STOP: bilance '+$t+' se zmenila ('+$d1+' -> '+$d2+')';exit 1}
}
if(-not $out.TrimStart().StartsWith('<!--EXPERTMODE-->')){'STOP: vysledek nezacina EXPERTMODE';exit 1}
'odebrano '+$blk.Length+' zn. (sekce "'+$lbl+'")'
'OUT delka '+$out.Length+' sha '+(Hx $out).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('out-123a-'+$lang+'.txt')),$out,$utf8)
Set-Clipboard -Value $out
'OUT OK - vysledek je ve schrance'
