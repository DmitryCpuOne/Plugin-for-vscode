import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';

export function activate(context: vscode.ExtensionContext) {
    console.log('Extension "Export Selection to Desktop" is now active!');

    // Регистрируем команду
    const disposable = vscode.commands.registerCommand(
        'exportSelectionToDesktop.export',
        async () => {
            const editor = vscode.window.activeTextEditor;

            if (!editor) {
                vscode.window.showWarningMessage('Нет активного редактора');
                return;
            }

            const selection = editor.selection;
            const selectedText = editor.document.getText(selection);

            if (!selectedText || selectedText.length === 0) {
                vscode.window.showWarningMessage('Не выделен текст для экспорта');
                return;
            }

            try {
                // Путь к рабочему столу
                const desktopPath = path.join(os.homedir(), 'Desktop');

                // Для Linux/macOS проверяем альтернативные варианты
                let desktopDirectory = desktopPath;
                if (process.platform !== 'win32') {
                    const userHome = os.homedir();
                    const possiblePaths = [
                        path.join(userHome, 'Desktop'),
                        path.join(userHome, 'desktop'),
                        path.join(userHome, 'Рабочий стол')
                    ];

                    for (const possiblePath of possiblePaths) {
                        if (fs.existsSync(possiblePath)) {
                            desktopDirectory = possiblePath;
                            break;
                        }
                    }
                }

                // Имя файла с индексом
                const baseFileName = 'vscode_export';
                const fileExtension = '.txt';

                let fileIndex = 1;
                let outputPath = path.join(
                    desktopDirectory,
                    `${baseFileName}${fileIndex}${fileExtension}`
                );

                while (fs.existsSync(outputPath)) {
                    fileIndex++;
                    outputPath = path.join(
                        desktopDirectory,
                        `${baseFileName}${fileIndex}${fileExtension}`
                    );
                }

                // Сохраняем файл
                fs.writeFileSync(outputPath, selectedText, 'utf8');

                vscode.window.showInformationMessage(
                    `Текст успешно экспортирован в ${outputPath}`
                );
                console.log('Файл создан по пути:', outputPath);

            } catch (error) {
                vscode.window.showErrorMessage(`Ошибка при экспорте: ${error}`);
            }
        }
    );

    context.subscriptions.push(disposable);
}

export function deactivate() {}
