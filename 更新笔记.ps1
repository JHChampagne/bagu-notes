$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
function Invoke-CheckedGit {
    & git @args
    if ($LASTEXITCODE -ne 0) { throw 'Git 操作失败，请检查上方提示。' }
}
try {
    Invoke-CheckedGit pull --rebase --autostash origin main
    Invoke-CheckedGit add -- '八股回答.md'
    & git diff --cached --quiet -- '八股回答.md'
    if ($LASTEXITCODE -eq 1) {
        $message = '更新学习笔记 ' + (Get-Date -Format 'yyyy-MM-dd HH:mm')
        Invoke-CheckedGit commit -m $message -- '八股回答.md'
    } elseif ($LASTEXITCODE -ne 0) {
        throw '无法检查笔记更新。'
    } else {
        Write-Host '正文没有新的修改。'
    }
    Invoke-CheckedGit push origin main
    Write-Host ''
    Write-Host '同步完成，网页通常在几分钟内更新：' -ForegroundColor Green
    Write-Host 'https://jhchampagne.github.io/bagu-notes/'
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host '本地笔记仍然保留。请解决上述问题后重试。'
    exit 1
}
