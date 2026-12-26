from referencias import files,OUT,KIT,write
import json,statistics,re
from pathlib import Path
here=Path(__file__).parent
def read(f):return json.loads(f.read_text(encoding='utf8'))
def save(f,x):f.write_text(x,encoding='utf8')

def legendas_visuais(d):
    """Palavras capturadas no centro. Não recompor trechos ausentes."""
    source=d/'leitura.json'
    if not source.exists():return ''
    rows=json.loads(source.read_text(encoding='utf-8-sig'))
    groups={}
    last=None
    for row in rows:
        t=row['t']
        word=(row['word'] or '').strip(' .!?“”,"…-')
        if not re.fullmatch(r"[A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)*",word):continue
        if not last or last[0]!=word.casefold() or t-last[1]>.45:
            groups.setdefault(int(t//10)*10,[]).append(word)
        last=word.casefold(),t
    lines=['','## Fragmentos de texto em tela','',
        f'Leitura experimental de {len(rows)} recortes pela API de OCR do Windows em português. Há lacunas, repetições e ruído visual. As palavras seguem a ordem de detecção e não confirmam a fala. [Recortes iniciais](ocr00.png) · [Dados brutos com tempos](leitura.json)','']
    for start,words in groups.items():
        lines.append(f"**{start}–{start+10} s** " + ' '.join(words))
    return '\n\n'.join(lines)
def rows():return [line.split('|') for file in ('leituras','leituras2') for line in (here/(file+'.txt')).read_text(encoding='utf8').splitlines() if line]
sounds={
2:'Ruído de passagem sobre fundo musical discreto, efeito vocal cômico após a negação. Em 8–13 s a chuva cresce até a batida no carro. Em 62,7 s há um ruído grave de movimento.',
3:'Fundo de via com buzina e pontuação aguda na fila. Base rítmica baixa, ruído de deslocamento e pequeno toque depois de “túnel”. No fim se ouve um golpe seco.',
5:'Ar contínuo e discreta base melódica. Som agudo de recipiente na apresentação do balde e sopro mantido na parte de compressão. O ruído continua após a última frase.',
7:'Música leve, respiração ofegante ao subir. Em torno de 121,6 s uma nota cômica descendente acentua a hipótese de queda da cabine. Toque agudo no encerramento.',
8:'Fritura audível sob o contraste entre fundo queimado e meio frio. Base melódica suave no trecho da grade. Bipe isolado logo após a palavra da chamada final.',
9:'Efeito agudo de esforço na abertura, seguido de pequenos cliques. Pulsação grave e batidas acentuam a transmissão do pistão para a roda em torno de 46 s. Base musical baixa.',
10:'Batidas rápidas ao empilhar andares. Música leve com ruído seco quando a viga racha, pássaros na cauda. A pausa antes da negação destaca o erro.',
11:'Impacto e ruído agudo cômico na falha do campo. Multidão ao fundo cresce na chamada final, com base musical baixa e toque percussivo na parte da arquibancada.',
13:'Passos rápidos no início, assobio de queda e pequena ênfase no fracasso. Na cabine se ouvem cliques e ar em movimento sobre música rítmica discreta.',
14:'Chuva sustentada, crepitação e descarga sobre voz. Perto de 81 s batida metálica na apresentação das barras, toque agudo e pássaros. Música pouco distinguível no temporal.',
16:'Batidas de montagem e chuva logo depois da laje. Pássaros e música baixa sob o trecho das ripas. A chamada final preserva a ambiência externa.',
19:'Pássaros, motivo musical discreto e colapso ruidoso no fim da primeira negação. Perto de 119 s o som de aplicação na parede pontua a massa. Efeito agudo na saída.',
21:'Cliques de contato e ascensão de ruído junto ao brilho. Efeito vocal curto. Na parte do gás se ouvem notas espaçadas e whoosh. A chamada termina com acorde brilhante.',
22:'Correnteza audível entre frases, pontuação aguda e corte de madeira. A voz acentua duas vezes “puxa” na transmissão de cargas. Música encoberta pela ambiência na amostra.',
23:'Veículo passa e uma risada pontua o trocadilho da lama. Perto de 106 s há chuva, derrapagem, batida e nova risada. Latido na cauda. Base musical difícil de distinguir.',
25:'Nota descendente na deterioração dos alimentos. Base musical discreta. Em torno de 100 s o fechamento magnético recebe um baque curto. Efeito agudo na palavra final.'}
def stamp(t):
    ms=round(t*1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
def main():
    index=[];total=0;asr=0;count=0;shots=[]
    for (i,src,d),(frame,key,hook,story,effects,goal,cue) in zip(files(),rows(),strict=True):
        m=read(d/'fonte.json')
        v=next(x for x in m['streams'] if x['codec_type']=='video')
        a=next((x for x in m['streams'] if x['codec_type']=='audio'),None)
        duration=float(m['format']['duration']);total+=duration
        time=read(d/'tempos.json')[int(frame)]
        shots.append(dict(id=i,key=key,frame=int(frame),time=time,objective=goal,sound=cue))
        body=f"""# {i:02} · {src.stem.split('[')[0].strip()}

[Arquivo original](../../../../Videos%20para%20treinamento/{src.name.replace(' ','%20').replace('#','%23')}) · [FFprobe](fonte.json) · {duration:.3f} s · {v['codec_name']} {v['width']} × {v['height']} · FPS médio {v['avg_frame_rate']} · {src.stat().st_size/1e6:.2f} MB

## Gancho e pergunta em aberto

{hook}

## Roteiro visual, ritmo e câmera

{story}

{effects}

![Planos e tempos](amostras.jpg)

## Recorte de produção em {time:g} s

{goal} Para sonorizar o novo plano, experimentar o efeito “{cue}”. Esta escolha é de direção de som.

[Ver quadro selecionado](k{int(frame):02}.jpg)

"""
        if (d/'ritmo.json').exists():
            r=read(d/'ritmo.json')
            body+='Mudanças de imagem candidatas a 4 Hz, em segundos (incluem movimentos rápidos e flashes) — '+', '.join(map(str,r['mudancas']))+'. [Série temporal](ritmo.json)\n\n'
        body+='## Voz, trilha e efeitos\n\n'
        if not a:
            status='Sem faixa'
            if (d/'leitura.json').exists():status+=' · OCR parcial'
            body+='O MP4 não contém stream de áudio nem de legenda. Palavras queimadas aparecem nas imagens. Não é possível atestar fala, efeito, música ou sincronia sonora neste arquivo. A leitura acima é visual.\n'
        else:
            count+=1
            so=read(d/'som.json')
            body+=f"""{a['codec_name']} · {a['sample_rate']} Hz · {a['channels']} canais. Escuta dos primeiros 6 s, de 4 s ao redor de {so['transientes'][4]} s e dos últimos 4 s. {sounds[i]}

[Análise da mistura](som.json) em janelas de 50 ms. Níveis p10, mediana e p90 em dBFS {so['nivel_dBFS']}. Picos de mudança espectral em segundos {so['transientes']}. Os picos podem vir da fala. Não há separação de instrumentos.

"""
            status='ASR pendente'
            if (d/'fala.json').exists():
                lines=read(d/'fala.json'); asr+=1;status='ASR base'
                words=[w for l in lines for w in l['palavras']]
                hits=[w[2] for w in words if abs(w[0]-time)<1.5]
                rates=[sum(lo<=w[0]<lo+15 for w in words) for lo in range(0,int(duration)-14,15)]
                body+=f"""A abertura detectada foi “{lines[0]['texto']}”. Na janela de ±1,5 s do quadro escolhido o reconhecedor encontrou “{' '.join(hits)}”. Em blocos completos de 15 s foram reconhecidas {rates} palavras, na ordem. A fala em segunda pessoa avança por hipóteses, teste visual e consequência. Compare a pergunta inicial com a chamada final.

## Transcrição automática da faixa

Whisper base em português, sem revisão integral. Pode omitir palavras, errar nomes e repetir frases. [Palavras com tempos e confiança](fala.json) · [SRT](fala.srt)

"""
                body+='\n\n'.join(f"**{l['inicio']:.2f}–{l['fim']:.2f} s** {l['texto']}" for l in lines)
                save(d/'fala.srt','\n\n'.join(f"{j}\n{stamp(l['inicio'])} --> {stamp(l['fim'])}\n{l['texto']}" for j,l in enumerate(lines,1)))
        if not a:body+=legendas_visuais(d)
        save(d/'estudo.md',body+'\n')
        index.append(f'| [{i:02} · {key}]({i:02}/estudo.md) | {duration:.2f} | {time:g} | {status} | {goal} |')
    write(OUT/'shots.json',shots)
    save(OUT/'README.md',f"""# Estudo das 25 referências

{total:.2f} segundos de originais. {count} faixas Opus, {asr} transcrições automáticas de ponta a ponta, nove MP4 sem faixa. O conjunto tem 400 imagens amostradas por tempo de apresentação de quadros-chave. O primeiro par prioriza a abertura. A amostragem não determina a duração exata de cada corte. Escutas parciais identificam sinais da mistura. Não medimos retenção de espectadores.

## Direção para novas sequências

1. Mostrar o custo do problema antes de dar o nome da peça. O congestionamento de 03, a lama de 23 e o degrau de 07 funcionam mesmo sem a locução.
2. Usar uma tentativa plausível e um efeito que a contradiz. Dar uma batida à consequência e um respiro à pergunta. Em 19 o desmoronamento é a pontuação da frase.
3. Guardar uma âncora quando mudar a escala. Em 05 a sala se mantém reconhecível entre o balde, a serpentina e a parede aberta. Cortar na direção do movimento.
4. Reservar setas para algo invisível. Em 17 os comprimentos variam com a profundidade, em 04 duas temperaturas podem ser lidas juntas. Manter o centro inferior livre para as palavras.
5. Repetir o teste com uma mudança por vez. Em 07, 14 e 24 o retrocesso marca uma nova hipótese. Resolver o primeiro problema antes da pergunta final.
6. Separar textura sonora, ação e frase. No gancho de 23 a risada vem depois da lama. Em 08 o bipe fecha o pedido de comentário. Um transiente sozinho não identifica o objeto.

| Estudo | Duração (s) | Recorte (s) | Voz | Plano |
|---|---:|---:|---|---|
"""+'\n'.join(index)+'\n')
    print(asr,'transcrições,',len(shots),'estudos')
if __name__=='__main__':main()
