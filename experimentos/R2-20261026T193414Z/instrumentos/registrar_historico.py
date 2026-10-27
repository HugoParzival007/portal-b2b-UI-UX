"""Append exclusivo no histórico global, preservando seu prefixo byte a byte."""
from pathlib import Path
import ctypes,hashlib,json,msvcrt,os,sys
from ctypes import wintypes
ROOT=Path(__file__).resolve().parents[1]
entry=Path(sys.argv[1]).resolve()
assert entry.is_relative_to(ROOT) and entry.is_file()
data=entry.read_bytes()
assert data.startswith((b'\n',b'\r\n')) and b'## [' in data
target=Path(r'C:\Users\Hugo_eonix\.codex\CODEX_WORK_HISTORY.md')
k=ctypes.WinDLL('kernel32',use_last_error=True)
k.CreateFileW.argtypes=[wintypes.LPCWSTR,wintypes.DWORD,wintypes.DWORD,wintypes.LPVOID,wintypes.DWORD,wintypes.DWORD,wintypes.HANDLE]
k.CreateFileW.restype=wintypes.HANDLE
h=k.CreateFileW(str(target),0xC0000000,1,None,4,0x80,None)
if h==wintypes.HANDLE(-1).value:raise ctypes.WinError(ctypes.get_last_error())
def digest(f,size):
    f.seek(0);result=hashlib.sha256();left=size
    while left:
        part=f.read(min(left,1024*1024))
        if not part:raise RuntimeError('Prefixo truncado')
        result.update(part);left-=len(part)
    return result.hexdigest()
with os.fdopen(msvcrt.open_osfhandle(h,os.O_RDWR|os.O_BINARY),'r+b') as f:
    before=f.seek(0,os.SEEK_END);old=digest(f,before)
    f.seek(0,os.SEEK_END);f.write(data);f.flush();os.fsync(f.fileno())
    after=f.seek(0,os.SEEK_END)
    assert after==before+len(data) and digest(f,before)==old
    f.seek(before);assert f.read()==data
receipt={'entrada':str(entry.relative_to(ROOT)),'historico':str(target),'bytes_antes':before,'bytes_depois':after,'prefixo_preservado':True,'append_verificado':True}
(entry.parent/(entry.stem+'.persistencia.json')).write_text(json.dumps(receipt,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(receipt,ensure_ascii=True))
