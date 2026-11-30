# p84g.ps1 - bal. 84g: v obsahu ze schranky prepise odkazy na stare slugy 10 kategorii (po 84b) na nove
# Pouziti: v editoru obsahu Ctrl+A, Ctrl+C, pak:  powershell -ep bypass -f .\p84g.ps1 cz <nazev>   (nebo sk)
# Meni JEN text uvnitr href="..." (relativni i absolutni URL). Jinak STOP a schranka beze zmeny.
param([string]$lang,[string]$tag='x')
$ErrorActionPreference='Stop'
function Hx($s){$h=[Security.Cryptography.SHA256]::Create();(($h.ComputeHash([Text.Encoding]::UTF8.GetBytes($s))|ForEach-Object{$_.ToString('x2')}) -join '')}
function C($t,$p){([regex]::Matches($t,[regex]::Escape($p))).Count}
if($lang -ne 'cz' -and $lang -ne 'sk'){'STOP: jazyk cz nebo sk';exit 1}
$cz=[ordered]@{
 '/fanfary-a-klaksony-c5244/'='/klaksony-a-fanfary-12v-a-24v-c5244/'
 '/svetelne-led-tabulky-c5841/'='/svetelne-led-tabulky-do-kamionu-c5841/'
 '/zaclonky-do-kamionu-c5788/'='/zaclonky-a-bordury-do-kamionu-c5788/'
 '/usb-zasuvky-c3716/'='/usb-zasuvky-12v-24v-do-auta-c3716/'
 '/autokoberce-c5793/'='/autokoberce-do-kamionu-a-dodavky-c5793/'
 '/kryty-kol-c5813/'='/kryty-kol-a-poklice-na-nakladni-auta-c5813/'
 '/potahy-volantu-c5831/'='/potahy-a-omotavky-na-volant-kamionu-c5831/'
 '/potahy-vyhrivane-s-ventilatorem-c5266/'='/vyhrivane-a-ventilovane-potahy-sedadel-c5266/'
 '/zpetna-zrcatka-skla-kryty-drzaky-c5477/'='/zpetna-zrcatka-na-kamion-c5477/'
 '/hydraulicke-zvedaky-c5857/'='/hydraulicke-zvedaky-pro-nakladni-auta-c5857/'
}
$sk=[ordered]@{
 '/fanfary-a-klaksony-c5244/'='/klaksony-a-fanfary-12v-a-24v-c5244/'
 '/svetelne-led-tabulky-c5841/'='/svetelne-led-tabulky-do-kamiona-c5841/'
 '/zaclonky-do-kamionov-c5788/'='/zaclonky-a-bordury-do-kamiona-c5788/'
 '/usb-zasuvky-c3716/'='/usb-zasuvky-12v-24v-do-auta-c3716/'
 '/autokoberce-c5793/'='/autokoberce-do-kamiona-a-dodavky-c5793/'
 '/kryty-kolies-c5813/'='/kryty-kolies-a-puklice-na-nakladne-auta-c5813/'
 '/potahy-volantu-c5831/'='/potahy-a-omotavky-na-volant-kamiona-c5831/'
 '/potahy-vyhrievane-s-ventilatorom-c5266/'='/vyhrievane-a-ventilovane-potahy-sedadiel-c5266/'
 '/spatne-zrkadla-skla-kryty-drziaky-c5477/'='/spatne-zrkadla-na-kamion-c5477/'
 '/hydraulicke-zdvihaky-c5857/'='/hydraulicke-zdvihaky-pre-nakladne-auta-c5857/'
}
if($lang -eq 'cz'){$map=$cz}else{$map=$sk}
$utf8=New-Object Text.UTF8Encoding($false)
$in=Get-Clipboard -Raw
if(-not $in){'STOP: schranka je prazdna';exit 1}
'IN  delka '+$in.Length+' sha '+(Hx $in).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('zaloha-84g-'+$lang+'-'+$tag+'.txt')),$in,$utf8)
$script:n=0;$script:hits=@{}
$out=[regex]::Replace($in,'href="([^"]*)"',{param($m)
  $v=$m.Groups[1].Value;$v0=$v
  foreach($k in $map.Keys){ if($v.Contains($k)){ $v=$v.Replace($k,$map[$k]); $script:n++; $script:hits[$k]=1+[int]$script:hits[$k] } }
  if($v -ne $v0){'href="'+$v+'"'}else{$m.Value}
})
if($script:n -lt 1){'STOP: zadny stary slug v href (nic k oprave)';exit 1}
foreach($k in $map.Keys){ if($out.Contains($k)){'STOP: stary slug zustava mimo href: '+$k+' ('+(C $out $k)+'x) - zkontrolovat rucne';exit 1} }
foreach($t in 'div','section','a','p','span','script','style','li','ul'){
  $d1=(C $in ('<'+$t+'>'))+(C $in ('<'+$t+' '))-(C $in ('</'+$t+'>'))
  $d2=(C $out ('<'+$t+'>'))+(C $out ('<'+$t+' '))-(C $out ('</'+$t+'>'))
  if($d1 -ne $d2){'STOP: bilance '+$t+' se zmenila';exit 1}
}
if((C $in 'href="') -ne (C $out 'href="')){'STOP: pocet href se zmenil';exit 1}
if($in.TrimStart().StartsWith('<!--EXPERTMODE-->') -and -not $out.TrimStart().StartsWith('<!--EXPERTMODE-->')){'STOP: EXPERTMODE';exit 1}
foreach($k in $script:hits.Keys){'  '+$k+' -> '+$map[$k]+'  '+$script:hits[$k]+'x'}
'nahrad celkem '+$script:n+'  OUT delka '+$out.Length+' sha '+(Hx $out).Substring(0,12)
[IO.File]::WriteAllText((Join-Path $PWD ('out-84g-'+$lang+'-'+$tag+'.txt')),$out,$utf8)
Set-Clipboard -Value $out
'OUT OK - vysledek je ve schrance'
