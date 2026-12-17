# s244 - stahne soubory balicku do C:\Users\Public\s244 a vypise velikosti
$d='C:\Users\Public\s244'; md $d -Force | Out-Null
$b='https://tagra.app/tools/bsadmin/s244/'
foreach($f in 'rcz.csv','rsk.csv','h.txt','m.txt'){ iwr ($b+$f) -OutFile "$d\$f" -UseBasicParsing }
gci $d | % { $_.Name+' '+$_.Length }
scb "$d\rcz.csv"
