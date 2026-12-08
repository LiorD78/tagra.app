# Jen cteni: kdo jsem na SQL TDT0003\POHODA, jake loginy existuji, databaze TDT CZ. Nic nemeni.
param([string]$srv = 'TDT0003\POHODA')
$cs = "Server=$srv;Integrated Security=True;Connect Timeout=10;TrustServerCertificate=True"
function Q($sql) {
  $c = New-Object System.Data.SqlClient.SqlConnection $cs
  try { $c.Open() } catch { 'STOP pripojeni: ' + $_.Exception.Message; return }
  $cmd = $c.CreateCommand(); $cmd.CommandText = $sql
  $t = New-Object System.Data.DataTable; $t.Load($cmd.ExecuteReader()); $c.Close()
  $t | Format-Table -AutoSize | Out-String -Width 200
}
'== ja =='
Q "SELECT SYSTEM_USER AS ja, IS_SRVROLEMEMBER('sysadmin') AS sysadmin, @@SERVERNAME AS server, SERVERPROPERTY('IsIntegratedSecurityOnly') AS jen_windows_auth"
'== SQL loginy (bez hesel) =='
Q "SELECT name, type_desc, is_disabled, CONVERT(varchar(10),create_date,120) AS vytvoren, default_database_name FROM sys.server_principals WHERE type IN ('S','U','G') AND name NOT LIKE '##%' ORDER BY type, name"
'== sysadmin clenove =='
Q "SELECT m.name FROM sys.server_role_members r JOIN sys.server_principals m ON m.principal_id=r.member_principal_id JOIN sys.server_principals g ON g.principal_id=r.role_principal_id WHERE g.name='sysadmin'"
'== databaze StwPh_27381269 =='
Q "SELECT name FROM sys.databases WHERE name LIKE 'StwPh_27381269%' OR name LIKE 'StwPh_sys%' ORDER BY name"
