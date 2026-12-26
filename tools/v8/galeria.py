"""Materializa o parecer somente após revisão humana ou do agente principal."""
from pathlib import Path
import json,html,statistics
root=Path(__file__).resolve().parents[2]/'benchmarks'
shots=json.loads((root/'referencias/shots.json').read_text(encoding='utf8'))
def scores(n):
    raw=(root/f'rodada-{n}/critico.txt').read_text(encoding='utf-8-sig')
    result={}
    for line in raw.splitlines():
        key,score,note=line.split('|')
        if int(key) in result or not 1<=float(score)<=5 or not note.strip():
            raise ValueError(f'Parecer inválido na rodada {n}, plano {key}')
        result[int(key)]=float(score),note
    if set(result)!={s['id'] for s in shots}:raise ValueError(f'Parecer incompleto na rodada {n}')
    return result
def compare():
    rounds=sorted((int(p.parent.name.split('-')[1]),scores(int(p.parent.name.split('-')[1]))) for p in root.glob('rodada-*/critico.txt'))
    film=max(n for n,_ in rounds if (root/f'movimento-{n}-1080/controle.json').exists())
    current,values=rounds[-1]
    summary=[]
    for n,s in rounds:
        errors=[json.loads((root/f'referencias/{k:02}/v{n}/metricas.json').read_text())['erro_rgb'] for k in s]
        summary.append(f'Rodada {n} com {len(s)} planos, média crítica de {statistics.mean(x for x,_ in s.values()):.2f}/5 e erro RGB médio de {statistics.mean(errors):.2f}/255.')
    text=['# Revisão técnica e visual','',*summary,'','GPT-6.1 Terra, esforço baixo, leu as pranchas em grupos de cinco. O crítico teve acesso ao objetivo, ao quadro original e a três amostras 3D, sem permissão de edição. Os comentários foram consolidados depois da leitura das imagens pelo agente principal. A nota geral combina composição, objetos, personagens, proporções, materiais, luz, câmera e indícios de movimento. Três imagens não comprovam fluidez. A comparação não prova identidade nem autoriza publicação.','','O erro RGB mede a diferença absoluta média dos canais a 90 × 160. O centro de bordas usa o gradiente de luminância e distância normalizada no quadro. Legendas, marca, variação de exposição e mudanças de escala afetam as duas medidas. Mudança entre extremos pode ser só câmera. Cada rodada conserva os dados anteriores.','','| Plano | Parecer | Recorte |','|---|---|---|']
    count=sum(score>=4.5 for score,note in values.values())
    text[2:2]=[f'Na entrega V{current}, {count} de 25 planos atingiram a meta visual de 4,5/5. A nota se refere à semelhança visual das amostras. A aprovação técnica da engine exige testes separados.','',f'A [montagem V{film}](movimento-{film}-1080/ensaios.mp4) reúne os 25 recortes de dois segundos com efeitos propostos. A galeria abre o trabalho mais recente e permite consultar o histórico. A tabela também apresenta a entrega atual, sem selecionar notas melhores de outras versões.','']
    cards=[]
    for shot in shots:
        k=shot['id'];d=root/f'referencias/{k:02}'
        title=f"{k:02} · {shot['key']}"
        reports=[];buttons=[]
        for n,values in rounds:
            if k not in values:continue
            score,note=values[k]
            m=json.loads((d/f'v{n}/metricas.json').read_text())
            reports.append(f"""## Versão {n} · {score}/5

{note}

[Render](v{n}/render.png) · [Três fases](v{n}/movimento.jpg) · [Métricas](v{n}/metricas.json) · [Storyboard](../../rodada-{n}/storyboard.json)
 
Diferença absoluta RGB de {m['erro_rgb']:.2f}/255. Deslocamento do centro de bordas de {m['desvio_centro_de_bordas']:.3f}. Diferença de luminância de {m['desvio_luz']:+.1f}. Mudança de {m['mudanca_extremos']:.1f} entre extremos.""" )
            buttons.append(dict(v=n,score=score,note=note,metrics=m))
        choice=buttons[-1]
        n=choice['v'];mark=choice['score']
        status='Atingiu a meta visual nas amostras' if mark>=4.5 else 'Requer revisão'
        text.append(f"| [{title}](referencias/{k:02}/diferencas.md) | {mark}/5 · {status} | [Comparação](referencias/{k:02}/v{n}/comparacao.jpg) |")
        (d/'diferencas.md').write_text(f"""# {title} · {status}

[Estudo e fonte](estudo.md) · [Quadro a {shot['time']:g} s](referencia.jpg)

[Recorte V{film} com som em 1080 × 1920](../../movimento-{film}-1080/{k:02}.mp4) · [Nove amostras da fonte](trajetoria.jpg)

[Montagem anterior](../../movimento-3-1080/{k:02}.mp4)

{shot['objective']}

![Entrega consolidada, versão {n}](v{n}/comparacao.jpg)

"""+'\n\n'.join(reports)+'\n',encoding='utf8')
        cards.append(dict(title=title,rounds=buttons,preferred=buttons.index(choice),**shot))
    (root/'REVISAO.md').write_text('\n'.join(text)+'\n',encoding='utf8')
    page=(Path(__file__).with_name('galeria.html')).read_text(encoding='utf8')
    (root/'index.html').write_text(page.replace('FILM_VERSION',str(film)).replace('/*SHOTS*/',json.dumps(cards,ensure_ascii=False)),encoding='utf8')
    print(summary)
if __name__=='__main__':compare()
