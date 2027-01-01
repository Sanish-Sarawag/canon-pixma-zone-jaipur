$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$d = 'C:\Users\sanis\OneDrive\Desktop\Website brief Canon PIXMA Zone Jaipur.docx'
$out = 'C:\Users\sanis\OneDrive\Desktop\arpit sir web\brief-text.txt'
$z = [System.IO.Compression.ZipFile]::OpenRead($d)
$e = $z.Entries | Where-Object { $_.FullName -eq 'word/document.xml' }
$s = New-Object System.IO.StreamReader($e.Open())
$x = $s.ReadToEnd()
$z.Dispose()
$x = $x -replace '</w:p>', [char]10
$x = $x -replace '<[^>]+>', ''
[System.IO.File]::WriteAllText($out, $x)
Write-Output ("wrote " + (Get-Item $out).Length + " bytes")
