"""One-time migration of structural CSS; paint/type are owned by design.css."""
from pathlib import Path
import re
root=Path(__file__).resolve().parent.parent
source=(root/'docs/styles-before-redesign.txt').read_text(encoding='utf-8')
paint={'color','background','background-color','background-image','border-color','border-top-color','box-shadow','text-shadow','border-radius','font-family','font-size','font-weight','letter-spacing','font-synthesis','-webkit-font-smoothing'}
def convert(text):
    out=[];pos=0;combined={}
    while pos<len(text):
        start=text.find('{',pos)
        if start<0:break
        selector=text[pos:start].strip();depth=1;end=start+1
        while end<len(text) and depth:
            if text[end]=='{':depth+=1
            elif text[end]=='}':depth-=1
            end+=1
        body=text[start+1:end-1];pos=end
        selector=re.sub(r'^@charset[^;]*;','',selector).strip()
        if selector.startswith('@'):
            nested=convert(body)
            if nested:out.append(selector+'{'+nested+'}')
        elif selector and selector!=':root':
            props=[]
            for d in body.split(';'):
                if ':' not in d:continue
                k,v=d.split(':',1);k=k.strip()
                if k in paint:continue
                if k.startswith('border') and k not in ['border-collapse','border-spacing']:
                    # Existing border geometry is retained with the shared divider token.
                    v=re.sub(r'#[0-9a-fA-F]{3,8}\b','var(--border)',v)
                props.append(k+':'+v)
            if props:
                # Repeated selectors in one scope are merged in source order.
                declarations=dict(d.split(':',1) for d in props)
                if selector in combined:out[combined[selector]][1].update(declarations)
                else:combined[selector]=len(out);out.append((selector,declarations))
    return '\n'.join(x if isinstance(x,str) else x[0]+'{'+ ';'.join(k+':'+v for k,v in x[1].items())+'}' for x in out)
target=root/'src/ui';target.mkdir(exist_ok=True)
(target/'layout.css').write_text('/* Existing layout and control behavior; visual tokens live in design.css. */\n'+convert(source),encoding='utf-8')
(root/'styles.css').write_text('@charset "UTF-8";\n@import url("./src/ui/layout.css");\n@import url("./src/ui/design.css");\n',encoding='utf-8')
