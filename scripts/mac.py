from pathlib import Path
from PIL import Image
import plistlib,shutil,subprocess,sys,os
app=Path('dist/Mac/FocusBell.app')
contents=app/'Contents'
exe=contents/'MacOS/FocusBell'
exe.parent.mkdir(parents=True,exist_ok=True)
(contents/'Resources').mkdir(exist_ok=True)
shutil.copyfile('dist/FocusBell/FocusBell-mac_universal',exe)
exe.chmod(0o755)
Image.open('src/icon.png').save(contents/'Resources/FocusBell.icns')
info=dict(CFBundleName='FocusBell',CFBundleDisplayName='FocusBell',CFBundleIdentifier='com.bytegeekery.focusbell',CFBundleVersion='1',CFBundleShortVersionString='1.0.0',CFBundleExecutable='FocusBell',CFBundleIconFile='FocusBell.icns',CFBundlePackageType='APPL',CFBundleInfoDictionaryVersion='6.0',NSHighResolutionCapable=True,LSMinimumSystemVersion='12.0')
(contents/'Info.plist').write_bytes(plistlib.dumps(info))
if sys.platform=='darwin':
    subprocess.run(['codesign','--force','--sign','-',app],check=True)
    subprocess.run(['codesign','--verify','--strict',app],check=True)
    subprocess.run(['hdiutil','create','-ov','-volname','FocusBell','-srcfolder',app.parent,'-format','UDZO','release/FocusBell-macOS-universal.dmg'],check=True)
else:
    subprocess.run([os.environ['RCODESIGN'],'sign',app],check=True)
