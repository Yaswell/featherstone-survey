import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowRight, Check, Download, Feather, ShieldCheck, Sparkles } from 'lucide-react'
import './styles.css'
import './video.css'

type Answers = { name:string; email:string; relationship:string; overallRating:number; qualityRating:number; communicationRating:number; speedRating:number; nps:number; bestPart:string; improve:string; nextService:string; testimonialConsent:boolean }
const initial: Answers = { name:'', email:'', relationship:'', overallRating:0, qualityRating:0, communicationRating:0, speedRating:0, nps:-1, bestPart:'', improve:'', nextService:'', testimonialConsent:false }

function Brand({ compact=false }: {compact?:boolean}) { return <div className={`brand ${compact?'compact':''}`}><span className="brand-mark"><Feather size={17}/></span><span>FEATHERSTONE <b>LAB</b></span></div> }

function Rating({ value, onChange, max=5 }: {value:number; onChange:(n:number)=>void; max?:number}) {
  return <div className={`rating ${max===10?'nps':''}`}>{Array.from({length:max+1-(max===5?1:0)},(_,i)=>max===5?i+1:i).map(n=><button type="button" key={n} className={value===n?'selected':''} onClick={()=>onChange(n)} aria-label={`${n} de ${max}`}>{n}</button>)}</div>
}

function ScrollVideo({ step }: { step:number }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const frameRef = useRef(0)
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    cancelAnimationFrame(frameRef.current)
    if (step < 0) {
      const begin = performance.now()
      const breathe = (now:number) => {
        const phase = (Math.sin((now - begin) / 1150 * Math.PI) + 1) / 2
        video.currentTime = .12 + phase * 1.05
        frameRef.current = requestAnimationFrame(breathe)
      }
      const startBreathe = () => { frameRef.current = requestAnimationFrame(breathe) }
      if (video.readyState >= 1) startBreathe()
      else video.addEventListener('loadedmetadata', startBreathe, { once:true })
      return () => { cancelAnimationFrame(frameRef.current); video.removeEventListener('loadedmetadata', startBreathe) }
    }
    const target = Math.min(15, step * 2.5)
    const seek = () => {
      const delta = target - video.currentTime
      if (Math.abs(delta) < .035) { video.currentTime = target; return }
      video.currentTime += delta * .12
      frameRef.current = requestAnimationFrame(seek)
    }
    const start = () => { frameRef.current = requestAnimationFrame(seek) }
    if (video.readyState >= 1) start()
    else video.addEventListener('loadedmetadata', start, { once:true })
    return () => { cancelAnimationFrame(frameRef.current); video.removeEventListener('loadedmetadata', start) }
  }, [step])
  return <video ref={videoRef} className="artefact-video" muted playsInline preload="auto" poster="/featherstone-artefact.png">
    <source src="/video/featherstone-scroll.webm" type="video/webm"/>
    <source src="/video/featherstone-scroll.mp4" type="video/mp4"/>
  </video>
}

function Survey() {
  const [step,setStep]=useState(-1), [answers,setAnswers]=useState(initial), [sending,setSending]=useState(false), [done,setDone]=useState(false), [error,setError]=useState('')
  const total=7
  const update=(key:keyof Answers,value:string|number|boolean)=>setAnswers(a=>({...a,[key]:value}))
  const valid=useMemo(()=>[
    true, Boolean(answers.relationship), answers.overallRating>0, answers.qualityRating>0&&answers.communicationRating>0&&answers.speedRating>0,
    answers.nps>=0, Boolean(answers.bestPart.trim()), true
  ][step+1] ?? true,[answers,step])
  const next=()=>{ if(valid) setStep(s=>Math.min(total-1,s+1)) }
  async function submit(){ setSending(true); setError(''); try { const r=await fetch('/api/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(answers)}); if(!r.ok) throw new Error((await r.json()).error||'No pudimos guardar tu respuesta'); setDone(true) } catch(e){ setError(e instanceof Error?e.message:'Ocurrió un error') } finally{setSending(false)} }
  if(done) return <main className="complete"><div className="visual completion-visual" aria-hidden="true"><ScrollVideo step={6}/></div><div className="complete-orbit"/><Brand/><div className="complete-content"><div className="success-icon"><Check/></div><p className="eyebrow">TRANSMISIÓN COMPLETADA</p><h1>Tu perspectiva ya forma<br/>parte del laboratorio.</h1><p>Gracias por ayudarnos a diseñar una mejor experiencia.</p><button className="primary" onClick={()=>{setAnswers(initial);setStep(-1);setDone(false)}}>Volver al inicio</button></div></main>
  return <main className="app">
    <header><Brand compact/><div className="progress-meta"><span>{step<0?'INICIO':`0${step+1} / 0${total}`}</span><div className="progress"><i style={{width:`${Math.max(0,(step+1)/total*100)}%`}}/></div></div></header>
    <div className="visual" aria-hidden="true"><div className="grid"/><div className="halo"/><ScrollVideo step={step}/><div className={`scan-lines state-${Math.max(0,step)}`}/><div className="coordinates">FL — 18.4861° N<br/>CORE / {step<2?'ASSEMBLED':step<5?'EXPOSED':'SIGNAL'}</div></div>
    <section className="panel">
      {step<0 && <div className="screen intro"><p className="eyebrow"><Sparkles size={13}/> FEEDBACK PROTOCOL 01</p><h1>Construyamos lo<br/>próximo, <em className="energy-word">mejor.</em></h1><p className="lead">Una conversación de 3 minutos sobre tu experiencia con Featherstone Lab.</p><div className="trust"><ShieldCheck size={17}/> Respuestas privadas · Datos protegidos</div><button className="primary" onClick={next}>Comenzar <ArrowRight size={18}/></button><span className="scroll-hint"><ArrowDown size={14}/> AVANZA A TU RITMO</span></div>}
      {step===0 && <Screen n="01" title="Primero, cuéntanos tu relación con el Lab."><div className="choices">{['Soy cliente actual','Trabajé con ustedes antes','Colaboré como partner','Aún estoy explorando'].map(x=><button className={answers.relationship===x?'active':''} onClick={()=>update('relationship',x)} key={x}><span>{x}</span><i>{answers.relationship===x?<Check size={16}/>:<ArrowRight size={16}/>}</i></button>)}</div></Screen>}
      {step===1 && <Screen n="02" title="En general, ¿cómo fue tu experiencia?"><p className="helper">1 = muy por debajo · 5 = excepcional</p><Rating value={answers.overallRating} onChange={v=>update('overallRating',v)}/></Screen>}
      {step===2 && <Screen n="03" title="Evaluemos las capas del servicio."><div className="metrics"><Metric label="Calidad del resultado" value={answers.qualityRating} set={v=>update('qualityRating',v)}/><Metric label="Comunicación" value={answers.communicationRating} set={v=>update('communicationRating',v)}/><Metric label="Agilidad y tiempos" value={answers.speedRating} set={v=>update('speedRating',v)}/></div></Screen>}
      {step===3 && <Screen n="04" title="¿Qué tan probable es que nos recomiendes?"><Rating max={10} value={answers.nps} onChange={v=>update('nps',v)}/><div className="scale-labels"><span>Nada probable</span><span>Totalmente</span></div></Screen>}
      {step===4 && <Screen n="05" title="¿Qué fue lo más valioso de trabajar juntos?"><textarea autoFocus maxLength={1500} value={answers.bestPart} onChange={e=>update('bestPart',e.target.value)} placeholder="Cuéntanos qué marcó la diferencia…"/><small>{answers.bestPart.length} / 1500</small></Screen>}
      {step===5 && <Screen n="06" title="¿Qué podríamos rediseñar para hacerlo aún mejor?"><textarea autoFocus maxLength={1500} value={answers.improve} onChange={e=>update('improve',e.target.value)} placeholder="Toda idea es bienvenida (opcional)…"/><label className="consent"><input type="checkbox" checked={answers.testimonialConsent} onChange={e=>update('testimonialConsent',e.target.checked)}/><span>Podemos contactarte para convertir tus comentarios en testimonio.</span></label></Screen>}
      {step===6 && <Screen n="07" title="Última capa: ¿seguimos en contacto?"><div className="field-row"><label>Nombre (opcional)<input value={answers.name} onChange={e=>update('name',e.target.value)} placeholder="Tu nombre"/></label><label>Email (opcional)<input type="email" value={answers.email} onChange={e=>update('email',e.target.value)} placeholder="tu@email.com"/></label></div><label>¿Qué te gustaría construir después?<input value={answers.nextService} onChange={e=>update('nextService',e.target.value)} placeholder="Una web, una marca, un nuevo producto…"/></label>{error&&<p className="error">{error}</p>}</Screen>}
      {step>=0 && <nav><button className="back" onClick={()=>setStep(s=>s-1)}>Atrás</button>{step===total-1?<button className="primary" onClick={submit} disabled={sending}>{sending?'Transmitiendo…':'Enviar feedback'} <ArrowRight size={18}/></button>:<button className="primary" onClick={next} disabled={!valid}>Continuar <ArrowRight size={18}/></button>}</nav>}
    </section>
  </main>
}
function Screen({n,title,children}:{n:string;title:string;children:React.ReactNode}){return <div className="screen question"><p className="eyebrow">CAPA {n} / SIGNAL</p><h2>{title}</h2>{children}</div>}
function Metric({label,value,set}:{label:string;value:number;set:(n:number)=>void}){return <div className="metric"><span>{label}</span><Rating value={value} onChange={set}/></div>}
function Admin(){ const [key,setKey]=useState(''); return <main className="admin"><Brand/><p className="eyebrow">DATA CONSOLE</p><h1>Resultados de la encuesta</h1><p>Introduce tu clave privada para descargar todas las respuestas en CSV compatible con Excel.</p><div className="admin-box"><input type="password" value={key} onChange={e=>setKey(e.target.value)} placeholder="ADMIN_KEY"/><a className={`primary ${!key?'disabled':''}`} href={key?`/api/export?key=${encodeURIComponent(key)}`:'#'}><Download size={18}/> Exportar CSV</a></div><a href="/">← Volver a la encuesta</a></main> }
function App(){return location.pathname==='/resultados'?<Admin/>:<Survey/>}
createRoot(document.getElementById('root')!).render(<App/>)
