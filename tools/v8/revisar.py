"""Prepara uma rodada NOVA ou publica um parecer revisto. Execute na raiz do kit."""
from pathlib import Path
import subprocess, os, sys, argparse, shutil
from galeria import root, compare, scores

parser=argparse.ArgumentParser()
parser.add_argument("action",choices=["render","publicar"])
parser.add_argument("number",type=int)
args=parser.parse_args()
n=args.number
limit=int(os.environ.get('LPMM_TENTATIVAS','3'))
if not 1<=n<=limit:parser.error(f'Rodada {n} fora do intervalo 1 a {limit}')
out=root/f'rodada-{n}'
if args.action=='render':
    if (out/'critico.txt').exists():parser.error(f'Parecer já registrado em {out}')
    if n>1:
        previous=root/f'rodada-{n-1}'
        scores(n-1)
        if not (out/'ajustes.json').exists() and (previous/'ajustes.json').exists():
            out.mkdir(exist_ok=True)
            shutil.copyfile(previous/'ajustes.json',out/'ajustes.json')
    if not all((out/f'{k}-{f}.bmp').exists() for k in range(1,26) for f in (0,3,5)):
        subprocess.run(['node','tools/v8/provas.mjs',str(n)],cwd=root.parent,check=True)
    subprocess.run([sys.executable,'tools/v8/comparar.py',str(n)],cwd=root.parent,check=True)
    print('Envie os cinco painéis ao avaliador independente. Confira o parecer antes de gravar critico.txt.')
else:
    scores(n)
    compare()
