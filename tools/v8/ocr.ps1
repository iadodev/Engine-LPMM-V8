# Windows PowerShell 5.1, OCR do Windows em pt-BR.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.IRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.SoftwareBitmap,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Media.Ocr.OcrResult,Windows.Foundation,ContentType=WindowsRuntime]
$adapt=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.IsGenericMethod -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Read-WinResult($op,[type]$type){
 $task=$adapt.MakeGenericMethod($type).Invoke($null,@($op))
 $task.GetAwaiter().GetResult()
}
$language=[Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | Where-Object LanguageTag -eq 'pt-BR' | Select-Object -First 1
$engine=[Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($language)
if (!$engine){throw 'OCR pt-BR ausente'}
foreach($sub in (Get-ChildItem -Directory 'benchmarks/referencias')){
 $list=Join-Path $sub.FullName 'blocos.json'
 $out=Join-Path $sub.FullName 'leitura.json'
 if(!(Test-Path $list) -or (Test-Path $out)){continue}
 $times=Get-Content -Raw $list | ConvertFrom-Json
 $rows=@()
 $count=0
 foreach($img in (Get-ChildItem -LiteralPath $sub.FullName -Filter 'ocr*.png' | Sort-Object Name)){
   $file=Read-WinResult ([Windows.Storage.StorageFile]::GetFileFromPathAsync($img.FullName)) ([Windows.Storage.StorageFile])
   $stream=Read-WinResult ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
   $decoder=Read-WinResult ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
   $bitmap=Read-WinResult ($decoder.GetSoftwareBitmapAsync([Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8,[Windows.Graphics.Imaging.BitmapAlphaMode]::Ignore)) ([Windows.Graphics.Imaging.SoftwareBitmap])
   $result=Read-WinResult ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
   $best=@{}
   foreach($line in $result.Lines){
     foreach($word in $line.Words){
       $r=$word.BoundingRect
       $k=[math]::Floor(($r.Y+$r.Height/2)/104)
       $dist=[math]::Abs($r.X+$r.Width/2-272)
       if ($dist -lt 100 -and (!$best.ContainsKey($k) -or $dist -lt $best[$k].dist)){
        $best[$k]=@{dist=$dist;word=$word.Text}
       }
     }
   }
   for($j=0;$j -lt 18 -and $count -lt $times.Count;$j++){
     $rows+=@{t=$times[$count];word=$best[[double]$j].word}
     $count++
   }
   $bitmap.Dispose()
   $stream.Dispose()
 }
 $rows | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 $out
 Write-Output "$($sub.Name) $count"
}
