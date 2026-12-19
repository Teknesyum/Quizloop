param([string]$Klasor, [string]$Dil = 'tr')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
[void][Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType = WindowsRuntime]
[void][Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
[void][Windows.Globalization.Language, Windows.Foundation, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
  })[0]
function Bekle($islem, [Type]$tur) {
  $gorev = $asTask.MakeGenericMethod($tur).Invoke($null, @($islem))
  $gorev.Wait() | Out-Null
  $gorev.Result
}
$motor = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new($Dil))
if ($null -eq $motor) { throw "OCR dili kurulu değil: $Dil" }
$utf8 = New-Object System.Text.UTF8Encoding($false)
foreach ($resim in Get-ChildItem -LiteralPath $Klasor -Filter *.png | Sort-Object Name) {
  $dosya = Bekle ([Windows.Storage.StorageFile]::GetFileFromPathAsync($resim.FullName)) ([Windows.Storage.StorageFile])
  $akis = Bekle ($dosya.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $cozucu = Bekle ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($akis)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bit = Bekle ($cozucu.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $sonuc = Bekle ($motor.RecognizeAsync($bit)) ([Windows.Media.Ocr.OcrResult])
  $satirlar = $sonuc.Lines | ForEach-Object { $_.Text }
  [System.IO.File]::WriteAllText($resim.FullName + '.txt', ($satirlar -join "`n"), $utf8)
  $akis.Dispose()
}
