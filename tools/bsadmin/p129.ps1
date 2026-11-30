# p129.ps1 - bal. 129: Horni informacni lista v9 - zvednout ?v= (varianta B)
# Pouziti: v editoru Horni informacni panel Ctrl+A, Ctrl+C, pak: powershell -ep bypass -f .\p129.ps1 cz   (nebo sk)
param([string]$lang)
$ErrorActionPreference='Stop'
function Hx($s){$h=[Security.Cryptography.SHA256]::Create();(($h.ComputeHash([Text.Encoding]::UTF8.GetBytes($s))|ForEach-Object{$_.ToString('x2')}) -join '')}
function C($t,$p){([regex]::Matches($t,[regex]::Escape($p))).Count}
if($lang -eq 'cz'){$map=[ordered]@{'tmx-lista-cz.css?v=20261129a'='tmx-lista-cz.css?v=20261130a';'tmx-chat-cz.js?v=20261117a'='tmx-chat-cz.js?v=20261130a'};$keep=@('tmx-lista-cz.js?v=20261117a')}
elseif($lang -eq 'sk'){$map=[ordered]@{'tmx-lista-sk.css?v=20261129a'='tmx-lista-sk.css?v=20261130a';'tmx-lista-sk.js?v=20261121a'='tmx-lista-sk.js?v=20261130a'};$keep=@()}
else{'STOP: jazyk cz nebo sk';exit 1}
$utf8=New-Object Text.UTF8Encoding($false)
$in=Get-Clipboard -Raw
if(-not $in){'STOP: schranka je prazdna';exit 1}
'IN  delka '+$in.Length+' sha '+(Hx $in).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('zaloha-129-'+$lang+'.txt')),$in,$utf8)
if((C $in 'tagra.app/assets/truckmall/') -lt 1){'STOP: ve schrance neni horni lista (chybi tagra.app/assets/truckmall/)';exit 1}
$out=$in
foreach($k in $map.Keys){ $n=C $in $k; if($n -ne 1){'STOP: '+$k+' nalezeno '+$n+'x (ocekavano 1x)';exit 1}; $out=$out.Replace($k,$map[$k]) }
foreach($k in $keep){ if((C $in $k) -ne 1){'POZOR: '+$k+' nalezeno '+(C $in $k)+'x (ma zustat beze zmeny)'} }
if(($in.Length + 0) -ne $out.Length){'STOP: delka se zmenila';exit 1}
foreach($t in 'div','a','link','script','style','span'){ if((C $in ('<'+$t)) -ne (C $out ('<'+$t))){'STOP: tag '+$t;exit 1} }
foreach($k in $map.Keys){'  '+$k+' -> '+$map[$k]}
'OUT delka '+$out.Length+' sha '+(Hx $out).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('out-129-'+$lang+'.txt')),$out,$utf8)
Set-Clipboard -Value $out
'OUT OK - vysledek je ve schrance'
