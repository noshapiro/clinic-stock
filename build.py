import re,subprocess,os,shutil
B='build/';D='dist/'
shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
p2=open(B+'part2.js').read();_,rest=p2.split('<script>\n{',1)
p5=open(B+'part5.js').read();p5_body,_=p5.rsplit('}\n</script>',1)
files={'app-core.js':rest,'app-views.js':open(B+'part3.js').read(),'app-more.js':open(B+'part4.js').read()+open(B+'match.js').read(),'app-lists.js':open(B+'rounds-data.js').read(),'app-rounds.js':open(B+'part6.js').read()+open(B+'part7.js').read(),'app-fixes.js':open(B+'part8.js').read(),'app-start.js':p5_body}
for k,v in files.items(): files[k]=re.sub(r'(?<![.\w$])status(?=\s*[=(])','setStatus',v)
html=open(B+'part1.html').read()+open(B+'part1b.html').read()+open(B+'part1c.html').read()
css='\n'.join(re.findall(r'<style>(.*?)</style>',html,re.S))
html=re.sub(r'<style>.*?</style>\n?','',html,flags=re.S)
V=open('VERSION').read().strip() if os.path.exists('VERSION') else '2'
html=html.replace('</head>',f'<link rel="stylesheet" href="app.css?v={V}">\n</head>',1)
html=re.sub(r'\n\s+','\n',html)
scripts=f'\n<script src="config.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js"></script>\n<script src="i18n-he.js?v={V}"></script>\n'+''.join(f'<script src="{k}?v={V}"></script>\n' for k in files)+'</body>\n</html>\n'
open(D+'index.html','w').write(html+scripts)
open(D+'src-app.css','w').write(css)
for k,v in files.items():
    open(D+'src-'+k,'w').write(v)
    subprocess.run(f'npx -y esbuild@0.24.0 ./{D}src-{k} --minify-whitespace --minify-syntax --charset=utf8 --log-level=warning > {D}{k}',shell=True,check=True)
    subprocess.run(['node','--check',D+k],check=True)
subprocess.run(f'npx -y esbuild@0.24.0 ./{D}src-app.css --minify --charset=utf8 --log-level=warning > {D}app.css',shell=True,check=True)
for f in os.listdir(D):
    if f.startswith('src-'):os.remove(D+f)
for f in ['config.js','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png','favicon-32.png']:shutil.copy(f,D+f)
shutil.copy(B+'i18n-he.js',D+'i18n-he.js')
print('built',sorted(os.listdir(D)))
