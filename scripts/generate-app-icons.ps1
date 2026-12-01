Add-Type -AssemblyName System.Drawing

$projectRoot = Split-Path $PSScriptRoot -Parent
$assetRoot = Join-Path $projectRoot 'assets'
$fontPath = Join-Path $projectRoot 'node_modules\@expo\vector-icons\build\vendor\react-native-vector-icons\Fonts\Ionicons.ttf'
$fonts = [System.Drawing.Text.PrivateFontCollection]::new()
$fonts.AddFontFile($fontPath)
$fontFamily = $fonts.Families[0]
$forest = [System.Drawing.ColorTranslator]::FromHtml('#173F34')
$paper = [System.Drawing.ColorTranslator]::FromHtml('#FFFEFA')

function New-RoundedPath([single]$x, [single]$y, [single]$size, [single]$radius) {
  $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $diameter = $radius * 2
  $path.AddArc($x, $y, $diameter, $diameter, 180, 90)
  $path.AddArc($x + $size - $diameter, $y, $diameter, $diameter, 270, 90)
  $path.AddArc($x + $size - $diameter, $y + $size - $diameter, $diameter, $diameter, 0, 90)
  $path.AddArc($x, $y + $size - $diameter, $diameter, $diameter, 90, 90)
  $path.CloseFigure()
  return $path
}

function New-AppIcon([string]$name, [int]$size, [bool]$transparent, [single]$tileRatio, [single]$leafRatio, [bool]$monochrome) {
  $bitmap = [System.Drawing.Bitmap]::new($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $graphics.Clear($(if ($transparent) { [System.Drawing.Color]::Transparent } else { $forest }))

  if (-not $monochrome) {
    $tileSize = $size * $tileRatio
    $tileX = ($size - $tileSize) / 2
    $tilePath = New-RoundedPath $tileX $tileX $tileSize ($tileSize * 0.30)
    $tileBrush = [System.Drawing.SolidBrush]::new($paper)
    $graphics.FillPath($tileBrush, $tilePath)
    $tileBrush.Dispose()
    $tilePath.Dispose()
  }

  $leafPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $leafPath.AddString([string][char]62387, $fontFamily, [int][System.Drawing.FontStyle]::Regular, 400.0, [System.Drawing.PointF]::new(0, 0), [System.Drawing.StringFormat]::GenericTypographic)
  $bounds = $leafPath.GetBounds()
  $targetSize = $size * $leafRatio
  $scale = $targetSize / [Math]::Max($bounds.Width, $bounds.Height)
  $dx = ($size - $bounds.Width * $scale) / 2 - $bounds.X * $scale
  $dy = ($size - $bounds.Height * $scale) / 2 - $bounds.Y * $scale
  $matrix = [System.Drawing.Drawing2D.Matrix]::new([single]$scale, 0, 0, [single]$scale, [single]$dx, [single]$dy)
  $leafPath.Transform($matrix)
  $leafBrush = [System.Drawing.SolidBrush]::new($(if ($monochrome) { [System.Drawing.Color]::Black } else { $forest }))
  $graphics.FillPath($leafBrush, $leafPath)

  $bitmap.Save((Join-Path $assetRoot $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $leafBrush.Dispose()
  $leafPath.Dispose()
  $matrix.Dispose()
  $graphics.Dispose()
  $bitmap.Dispose()
}

New-AppIcon 'icon.png' 1024 $false 0.84 0.35 $false
New-AppIcon 'favicon.png' 256 $false 0.84 0.35 $false
New-AppIcon 'android-icon-foreground.png' 1024 $true 0.63 0.27 $false
New-AppIcon 'android-icon-monochrome.png' 1024 $true 0 0.47 $true
New-AppIcon 'splash-icon.png' 1024 $true 0.63 0.27 $false

$fonts.Dispose()
