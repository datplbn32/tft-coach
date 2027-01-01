; Inno Setup 6 script: đóng gói bản cài đặt TFT Coach (cài 1 chạm, có icon đẹp, gỡ sạch qua Windows Settings)
#define MyAppName "TFT Coach"
#define MyAppVersion "2.2.1"
#define MyAppPublisher "TFT Coach"
#define MyAppURL "https://github.com/datplbn32/tft-coach"
#define MyAppExeName "TFT Coach.exe"

[Setup]
AppId={{8D6E3B4A-4C71-4A1E-9B83-7F19C0A5E210}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
DefaultDirName={localappdata}\Programs\TFT Coach
DefaultGroupName={#MyAppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
OutputDir=dist
OutputBaseFilename=TFT-Coach-Setup-v{#MyAppVersion}
SetupIconFile=coach.ico
UninstallDisplayIcon={app}\coach.ico
UninstallDisplayName={#MyAppName}
Compression=lzma2/normal
SolidCompression=yes
WizardStyle=modern

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Tạo biểu tượng TFT Coach trên màn hình chính (Desktop)"; GroupDescription: "Lối tắt:"; Flags: checkedonce

[Files]
Source: "TFT Coach.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "coach.ico"; DestDir: "{app}"; Flags: ignoreversion
Source: "chup.py"; DestDir: "{app}"; Flags: ignoreversion
Source: "quet.py"; DestDir: "{app}"; Flags: ignoreversion
Source: "vien.py"; DestDir: "{app}"; Flags: ignoreversion
Source: "chup.bat"; DestDir: "{app}"; Flags: ignoreversion
Source: "tao_shortcut.bat"; DestDir: "{app}"; Flags: ignoreversion
Source: "dong_bo_drive.gs"; DestDir: "{app}"; Flags: ignoreversion
Source: "README.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "html\*"; DestDir: "{app}\html"; Excludes: "app\bai-tu-che*.js"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "html\app\bai-tu-che.default.js"; DestDir: "{app}\html\app"; DestName: "bai-tu-che.js"; Flags: onlyifdoesntexist
Source: "data\cards.npz"; DestDir: "{app}\data"; Flags: ignoreversion
Source: "tools\tesseract\*"; DestDir: "{app}\tools\tesseract"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; IconFilename: "{app}\coach.ico"
Name: "{group}\Gỡ cài đặt {#MyAppName}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; IconFilename: "{app}\coach.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "Mở TFT Coach ngay sau khi cài xong"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}\__pycache__"
