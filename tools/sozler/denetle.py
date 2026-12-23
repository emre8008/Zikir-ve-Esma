"""Her sözün yanındaki asıl metin parçasını kaynak metinde arar. Kullanım: python3 -I denetle.py <metin klasörü> <txt...>"""
import glob,re,sys
def n(s): return re.sub(r'[\s\u200c،؛.:!؟«»()\u064b-\u0652]+','',s).replace('ي','ی').replace('ك','ک')
M={}
def metin(k):
    if k not in M: M[k]=n(' '.join(open(f,encoding='utf8',errors='ignore').read() for f in glob.glob(f'{sys.argv[1]}/**/{k}.txt',recursive=True)))
    return M[k]
var=yok=0
for f in sys.argv[2:]:
    k=None
    for i,l in enumerate(open(f,encoding='utf8'),1):
        l=l.strip()
        if not l or l[0]=='#': continue
        a=l.split('|')
        if l[0]=='@': k=a[3]; assert len(a)==4,(f,i); continue
        if len(a)!=6: print('ALAN',f,i,len(a)); continue
        if k=='-': continue
        if n(a[0]) and n(a[0]) in metin(k): var+=1
        else: yok+=1; print('YOK',f,i,a[0],a[2][:50])
print('bulundu',var,'bulunamadı',yok)
