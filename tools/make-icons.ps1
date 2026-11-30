# Erzeugt icons/icon-180.png und icons/icon-512.png: türkises Feld, Klemmbrett mit Tourenplan-Zeilen und orangem Haken.
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
New-Item -ItemType Directory -Force (Join-Path $root 'icons') | Out-Null

foreach ($size in 180, 512) {
  $s = $size / 100.0
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.Clear([System.Drawing.Color]::FromArgb(255, 0, 161, 154))

  # Klemmbrett
  $board = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 0, 115, 110))
  $g.FillRectangle($board, 22 * $s, 14 * $s, 56 * $s, 74 * $s)
  $paper = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 251, 248, 241))
  $g.FillRectangle($paper, 27 * $s, 22 * $s, 46 * $s, 60 * $s)
  $clip = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 200, 200, 205))
  $g.FillRectangle($clip, 38 * $s, 10 * $s, 24 * $s, 9 * $s)

  # Zeilen
  $line = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 34, 37, 43)), (3.2 * $s)
  foreach ($y in 34, 46, 58, 70) {
    $g.DrawLine($line, 33 * $s, $y * $s, 54 * $s, $y * $s)
  }
  # Haken
  $tick = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 243, 146, 0)), (6 * $s)
  $tick.StartCap = 'Round'; $tick.EndCap = 'Round'; $tick.LineJoin = 'Round'
  $g.DrawLines($tick, [System.Drawing.PointF[]]@(
    (New-Object System.Drawing.PointF (56 * $s), (62 * $s)),
    (New-Object System.Drawing.PointF (63 * $s), (70 * $s)),
    (New-Object System.Drawing.PointF (78 * $s), (48 * $s))))

  $bmp.Save((Join-Path $root "icons/icon-$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
Write-Output 'Icons erzeugt.'
