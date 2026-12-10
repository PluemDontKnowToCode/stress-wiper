import * as vscode from 'vscode'

export function getNonce()
{
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for(let i = 0;i < 32;i++)
    {
        text += possible.charAt(Math.floor(Math.random() * possible.length))
    }
    return text;
}

export function getTotalErrorCount(): number 
{
    let errorCount = 0;

    const allDiagnostics = vscode.languages.getDiagnostics();

    for(const [, diagnostics] of allDiagnostics)
    {
        for(const diagnostic of diagnostics)
        {
            if(diagnostic.severity === vscode.DiagnosticSeverity.Error)
                errorCount++;
        }
    }
    return errorCount;
}