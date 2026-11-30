# p128r.ps1 - bal. 128: OBNOVA sekce "Akce/Akcia do 30. 11. 2026" v a153 (odebrano predcasne 30. 11. 13:42)
# Vezme zalohu zaloha-123a-<lang>.txt (puvodni stav pred p123a), overi, ze aktualni obsah editoru (schranka)
# = zaloha bez sekce (tj. nikdo mezitim nic nemenil), a vrati zalohu + skript, ktery sekci skryje od 1. 12. 2026 0:00.
# Pouziti: v editoru 1. popisu a153 Ctrl+A, Ctrl+C, pak:  .\p128r.ps1 cz   (nebo sk)
param([string]$lang)
$ErrorActionPreference='Stop'
function Hx($s){$h=[Security.Cryptography.SHA256]::Create();(($h.ComputeHash([Text.Encoding]::UTF8.GetBytes($s))|ForEach-Object{$_.ToString('x2')}) -join '')}
function C($t,$p){([regex]::Matches($t,[regex]::Escape($p))).Count}
function N($s){($s -replace "`r`n","`n").Trim()}
if($lang -ne 'cz' -and $lang -ne 'sk'){'STOP: jazyk cz nebo sk';exit 1}
$utf8=New-Object Text.UTF8Encoding($false)
$name='zaloha-123a-'+$lang+'.txt'
$zf=$null
foreach($d in @($PWD.Path,$env:TEMP,(Join-Path $env:TEMP '5'),$env:USERPROFILE,(Join-Path $env:USERPROFILE 'Documents'))){ if($d -and (Test-Path (Join-Path $d $name))){$zf=Join-Path $d $name;break} }
if(-not $zf){ $f=Get-ChildItem -Path $env:TEMP,$env:USERPROFILE -Filter $name -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1; if($f){$zf=$f.FullName} }
if(-not $zf){'STOP: zaloha '+$name+' nenalezena';exit 1}
'ZALOHA '+$zf
$z=[IO.File]::ReadAllText($zf,$utf8)
$cur=Get-Clipboard -Raw
if(-not $cur){'STOP: schranka je prazdna';exit 1}
if(-not $z.TrimStart().StartsWith('<!--EXPERTMODE-->')){'STOP: zaloha nezacina EXPERTMODE';exit 1}
if($lang -eq 'cz'){$lbl='Akce do 30. 11. 2026'}else{$lbl='Akcia do 30. 11. 2026'}
$re='(?s)[ \t]*<section class="tmx-band tmx-band--gray" aria-label="'+[regex]::Escape($lbl)+'">.*?</section>[ \t]*(\r?\n)?'
$m=[regex]::Matches($z,$re)
if($m.Count -ne 1){'STOP: sekce v zaloze '+$m.Count+'x';exit 1}
$bez=$z.Remove($m[0].Index,$m[0].Length)
if((N $bez) -ne (N $cur)){'STOP: aktualni obsah editoru se lisi od zalohy bez sekce (nekdo menil a153) - nic nevkladat';exit 1}
if((C $cur 'data-copy="INSTALACE50"') -ne 0){'STOP: sekce akce uz v editoru je';exit 1}
$js='<script type="text/javascript">(function(){var s=document.querySelector(''section[aria-label="'+$lbl+'"]'');if(!s)return;var d=new Date("2026-12-01T00:00:00+01:00").getTime();function h(){if(Date.now()>=d){s.style.display="none";return true}return false}if(!h()){var i=setInterval(function(){if(h())clearInterval(i)},60000)}})();</script>'
$sec=$m[0].Value
$pos=$sec.LastIndexOf('</section>')+10
$sec2=$sec.Substring(0,$pos)+"`r`n"+$js+$sec.Substring($pos)
$out=$z.Substring(0,$m[0].Index)+$sec2+$z.Substring($m[0].Index+$m[0].Length)
if((C $out 'data-copy="INSTALACE50"') -ne 1){'STOP: kod INSTALACE50 ve vysledku '+(C $out 'data-copy="INSTALACE50"')+'x';exit 1}
foreach($t in 'div','section','a','p','span','style'){
  $d1=(C $z ('<'+$t+'>'))+(C $z ('<'+$t+' '))-(C $z ('</'+$t+'>'))
  $d2=(C $out ('<'+$t+'>'))+(C $out ('<'+$t+' '))-(C $out ('</'+$t+'>'))
  if($d1 -ne $d2){'STOP: bilance '+$t+' se zmenila';exit 1}
}
if(((C $out '<script')-(C $out '</script>')) -ne ((C $z '<script')-(C $z '</script>'))){'STOP: bilance script';exit 1}
'IN  delka '+$cur.Length+'  ZALOHA '+$z.Length+'  OUT '+$out.Length+' sha '+(Hx $out).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('out-128r-'+$lang+'.txt')),$out,$utf8)
Set-Clipboard -Value $out
'OUT OK - obnovena sekce + skryti od 1. 12. 0:00 je ve schrance'
